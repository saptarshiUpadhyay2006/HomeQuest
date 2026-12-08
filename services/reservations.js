const mongoose = require("mongoose");
const Booking = require("../models/booking.js");
const BookedNight = require("../models/bookedNight.js");
const razorpay = require("./razorpay.js");
const { nightsBetween } = require("../utils/stay.js");

const HOLD_MS = 15 * 60 * 1000;
const PAYABLE = ["pending", "failed"];

// also catches old bookings that have no BookedNight docs
function hasPaidOverlap({ _id, listing, checkIn, checkOut }) {
    return Booking.exists({
        ...(_id && { _id: { $ne: _id } }),
        listing,
        paymentStatus: "paid",
        checkIn: { $lt: checkOut },
        checkOut: { $gt: checkIn }
    });
}

function releaseNights(bookingId) {
    return BookedNight.deleteMany({ booking: bookingId });
}

// hold (expiresAt) or confirm (null) every night. false if any is taken
async function claimNights(booking, expiresAt) {
    await BookedNight.init();
    const { listing, _id } = booking;
    const nights = nightsBetween(booking.checkIn, booking.checkOut);
    const othersNights = { listing, night: { $in: nights }, booking: { $ne: _id } };

    // TTL index only runs about once a minute
    await BookedNight.deleteMany({ ...othersNights, expiresAt: { $lte: new Date() } });

    if (await hasPaidOverlap(booking)) return false;

    const update = expiresAt ? { $set: { expiresAt } } : { $unset: { expiresAt: 1 } };
    const operations = nights.map(night => ({
        updateOne: { filter: { listing, night, booking: _id }, update, upsert: true }
    }));

    for (let attempt = 1; ; attempt++) {
        try {
            await BookedNight.bulkWrite(operations);
            return true;
        } catch (err) {
            if (err.code !== 11000) throw err;
            if (await BookedNight.exists(othersNights)) {
                await releaseNights(_id);
                return false;
            }
            // clashed with ourselves (redirect + webhook together), retry
            if (attempt >= 3) throw err;
        }
    }
}

async function blockNights(listing, checkIn, checkOut) {
    await BookedNight.init();
    const nights = nightsBetween(checkIn, checkOut);
    await BookedNight.deleteMany({ listing, night: { $in: nights }, expiresAt: { $lte: new Date() } });
    if (await hasPaidOverlap({ listing, checkIn, checkOut })) return false;

    const blockId = new mongoose.Types.ObjectId();
    try {
        await BookedNight.bulkWrite(nights.map(night => ({
            updateOne: { filter: { listing, night, blocked: true }, update: { $setOnInsert: { blockId } }, upsert: true }
        })));
        return true;
    } catch (err) {
        if (err.code !== 11000) throw err;
        await BookedNight.deleteMany({ blockId });
        return false;
    }
}

function unblockNights(listing, checkIn, checkOut) {
    return BookedNight.deleteMany({ listing, blocked: true, night: { $gte: checkIn, $lt: checkOut } });
}

async function refund(bookingId, paymentId) {
    const booking = await Booking.findOneAndUpdate(
        { _id: bookingId, refundStatus: { $exists: false } },
        { $set: { refundStatus: "processing" } },
        { new: true }
    );
    if (!booking) return null;
    try {
        const result = await razorpay.client.payments.refund(paymentId, {
            amount: Math.round(booking.totalPrice * 100)
        });
        await Booking.updateOne({ _id: bookingId }, { refundStatus: "processed", refundId: result.id });
        return "processed";
    } catch (err) {
        console.error(`Refund failed for booking ${bookingId}:`, err.error || err);
        await Booking.updateOne({ _id: bookingId }, { refundStatus: "failed" });
        return "failed";
    }
}

// only call after the signature is verified. safe to call twice
async function confirmPayment(bookingId, paymentId) {
    const booking = await Booking.findById(bookingId);
    if (!booking) return "ignored";
    if (booking.paymentStatus === "paid") return "already";

    const refundResult = async () => {
        const result = await refund(bookingId, paymentId);
        return result === "failed" ? "refund_failed" : "refunded";
    };

    if (booking.paymentStatus === "cancelled") {
        if (booking.razorpayPaymentId === paymentId) return "ignored";
        await Booking.updateOne({ _id: bookingId }, { razorpayPaymentId: paymentId });
        return refundResult();
    }

    if (!(await claimNights(booking, null))) {
        // hold expired and someone else got the dates
        const lost = await Booking.updateOne(
            { _id: bookingId, paymentStatus: { $in: PAYABLE } },
            { paymentStatus: "cancelled", razorpayPaymentId: paymentId, $unset: { expiresAt: 1 } }
        );
        return lost.modifiedCount ? refundResult() : "ignored";
    }

    const won = await Booking.updateOne(
        { _id: bookingId, paymentStatus: { $in: PAYABLE } },
        { paymentStatus: "paid", razorpayPaymentId: paymentId, $unset: { expiresAt: 1 } }
    );
    if (won.modifiedCount) return "confirmed";

    const latest = await Booking.findById(bookingId);
    if (latest.paymentStatus === "paid") return "already";
    await releaseNights(bookingId);
    return "ignored";
}

async function cancel(booking) {
    const before = await Booking.findOneAndUpdate(
        {
            _id: booking._id,
            $or: [
                { paymentStatus: { $in: PAYABLE } },
                { paymentStatus: "paid", checkIn: { $gt: new Date() } }
            ]
        },
        { paymentStatus: "cancelled", $unset: { expiresAt: 1 } },
        { new: false }
    );
    if (!before) return { cancelled: false, refund: null };
    await releaseNights(booking._id);
    const refundStatus = before.paymentStatus === "paid"
        ? await refund(before._id, before.razorpayPaymentId)
        : null;
    return { cancelled: true, refund: refundStatus };
}

module.exports = { HOLD_MS, claimNights, releaseNights, blockNights, unblockNights, confirmPayment, cancel };
