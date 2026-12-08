const { startApp, sign, day } = require("./helpers.js");
const { describe, it, before, after, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const { priceFor, validateStay } = require("../utils/stay.js");

describe("stay rules", () => {
    const listing = { price: 1000, weekendPrice: 1500 };

    it("charges the weekend rate for Friday and Saturday nights only", () => {
        // 2027-01-07 is a Thursday
        const { nights } = validateStay("2027-01-07", "2027-01-11", new Date("2027-01-01"));
        assert.equal(priceFor(listing, nights), 5000);
    });

    it("rejects impossible, reversed, past and oversized ranges", () => {
        const now = new Date("2027-01-10T12:00:00Z");
        for (const [a, b] of [["2027-02-30", "2027-03-02"], ["2027-01-20", "2027-01-20"],
            ["2027-01-05", "2027-01-12"], ["2027-02-01", "2027-09-01"], ["", ""], [undefined, undefined]]) {
            assert.throws(() => validateStay(a, b, now), { statusCode: 400 }, `${a} to ${b}`);
        }
    });
});

describe("booking and payment", () => {
    let t, host, alice, bob;

    before(async () => {
        t = await startApp();
        host = await t.login("host");
        alice = await t.login("alice");
        bob = await t.login("bob");
    });
    after(() => t.stop());

    let listing;
    beforeEach(async () => {
        t.gateway.refunds.length = 0;
        t.gateway.failRefund = false;
        await t.models.BookedNight.deleteMany({});
        await t.models.Booking.deleteMany({});
        await t.models.RateLimit.deleteMany({});
        await t.models.Listing.deleteMany({});
        listing = await t.createListing(host.user._id);
    });

    const reserve = (agent, from = 10, to = 13) => agent.post(`/listings/${listing._id}/bookings`)
        .type("form").send({ checkIn: day(from), checkOut: day(to) });

    const bookingOf = agent => t.models.Booking.findOne({ user: agent.user._id }).sort({ createdAt: -1 });

    const verify = (agent, booking, orderId = booking.razorpayOrderId, paymentId = "pay_1") =>
        agent.post(`/listings/${listing._id}/bookings/verify/${booking._id}`).type("form").send({
            razorpay_order_id: orderId,
            razorpay_payment_id: paymentId,
            razorpay_signature: sign(`${orderId}|${paymentId}`, process.env.RAZORPAY_KEY_SECRET)
        });

    const webhook = (booking, { paymentId = "pay_1", secret = process.env.RAZORPAY_WEBHOOK_SECRET, amount } = {}) => {
        const body = JSON.stringify({
            event: "payment.captured",
            payload: { payment: { entity: { id: paymentId, order_id: booking.razorpayOrderId, amount: amount ?? booking.totalPrice * 100 } } }
        });
        return t.request(t.app).post("/webhooks/razorpay")
            .set("Content-Type", "application/json")
            .set("X-Razorpay-Signature", sign(body, secret))
            .send(body);
    };

    const status = async id => (await t.models.Booking.findById(id)).paymentStatus;

    it("holds the dates and rejects an overlapping request", async () => {
        await reserve(alice).expect(200);
        await reserve(bob, 12, 15).expect(302);
        assert.equal(await t.models.Booking.countDocuments(), 1);
        assert.equal(await t.models.BookedNight.countDocuments(), 3);
    });

    it("allows back-to-back stays", async () => {
        await reserve(alice, 10, 13).expect(200);
        await reserve(bob, 13, 15).expect(200);
    });

    it("lets only one of many simultaneous requests win", async () => {
        const others = await Promise.all(["c1", "c2", "c3", "c4", "c5", "c6"].map(async name =>
            (await t.models.User.findOne({ username: name })) ? null : t.login(name)));
        const responses = await Promise.all(others.map(agent => reserve(agent)));
        assert.equal(responses.filter(r => r.status === 200).length, 1);
        assert.equal(await t.models.Booking.countDocuments(), 1);
        assert.equal(await t.models.BookedNight.countDocuments(), 3);
    });

    it("blocks dates already paid for, even without night records", async () => {
        await t.models.Booking.create({
            listing: listing._id, user: alice.user._id, totalPrice: 1, paymentStatus: "paid",
            checkIn: new Date(day(10)), checkOut: new Date(day(13))
        });
        await reserve(bob, 11, 12).expect(302);
        assert.equal(await t.models.Booking.countDocuments(), 1);
    });

    it("frees dates once an unpaid hold lapses", async () => {
        await reserve(alice).expect(200);
        await t.models.BookedNight.updateMany({}, { expiresAt: new Date(Date.now() - 1000) });
        await reserve(bob).expect(200);
    });

    it("does not block a guest with their own abandoned checkout", async () => {
        await reserve(alice).expect(200);
        await reserve(alice).expect(200);
    });

    it("rejects hosts booking their own listing", async () => {
        await reserve(host).expect(302);
        assert.equal(await t.models.Booking.countDocuments(), 0);
    });

    it("releases the hold if the payment order cannot be created", async () => {
        const razorpay = require("../services/razorpay.js").client;
        const original = razorpay.orders.create;
        razorpay.orders.create = async () => { throw new Error("down"); };
        try {
            await reserve(alice).expect(302);
        } finally {
            razorpay.orders.create = original;
        }
        assert.equal(await t.models.BookedNight.countDocuments(), 0);
        assert.equal(await t.models.Booking.countDocuments(), 0);
    });

    it("confirms a genuine payment once, however often it is reported", async () => {
        await reserve(alice).expect(200);
        const booking = await bookingOf(alice);
        await Promise.all([verify(alice, booking), webhook(booking), webhook(booking)]);
        await verify(alice, booking).expect(302);
        assert.equal(await status(booking._id), "paid");
        assert.equal(t.gateway.refunds.length, 0);
        assert.equal(await t.models.BookedNight.countDocuments({ booking: booking._id, expiresAt: null }), 3);
    });

    it("does not accept another order's signature", async () => {
        await reserve(alice, 10, 11).expect(200);
        const cheap = await bookingOf(alice);
        await reserve(bob, 20, 40).expect(200);
        const expensive = await bookingOf(bob);
        await verify(bob, expensive, cheap.razorpayOrderId).expect(302);
        assert.equal(await status(expensive._id), "pending");
    });

    it("changes nothing for a forged signature or another user's booking", async () => {
        await reserve(alice).expect(200);
        const booking = await bookingOf(alice);
        await alice.post(`/listings/${listing._id}/bookings/verify/${booking._id}`).type("form")
            .send({ razorpay_order_id: booking.razorpayOrderId, razorpay_payment_id: "pay_x", razorpay_signature: "forged" });
        await verify(bob, booking);
        await bob.post(`/listings/${listing._id}/bookings/verify/${booking._id}`).type("form").send({});
        assert.equal(await status(booking._id), "pending");
    });

    it("rejects webhooks with a bad signature or wrong amount", async () => {
        await reserve(alice).expect(200);
        const booking = await bookingOf(alice);
        await webhook(booking, { secret: "wrong" }).expect(400);
        await webhook(booking, { amount: 100 }).expect(200);
        assert.equal(await status(booking._id), "pending");
    });

    it("refunds a late payment when someone else now holds the dates", async () => {
        await reserve(alice).expect(200);
        const late = await bookingOf(alice);
        await t.models.BookedNight.updateMany({}, { expiresAt: new Date(Date.now() - 1000) });
        await reserve(bob).expect(200);

        await webhook(late).expect(200);
        await webhook(late).expect(200);
        assert.equal(await status(late._id), "cancelled");
        assert.equal(t.gateway.refunds.length, 1);
        assert.equal(await status((await bookingOf(bob))._id), "pending");
    });

    it("cancels a paid booking with one refund and frees the dates", async () => {
        await reserve(alice).expect(200);
        const booking = await bookingOf(alice);
        await verify(alice, booking);
        await bob.post(`/bookings/${booking._id}/cancel`).expect(302);
        assert.equal(await status(booking._id), "paid");

        await alice.post(`/bookings/${booking._id}/cancel`).expect(302);
        await alice.post(`/bookings/${booking._id}/cancel`).expect(302);
        await webhook(booking).expect(200);
        assert.equal(await status(booking._id), "cancelled");
        assert.deepEqual(t.gateway.refunds, [{ paymentId: "pay_1", amount: booking.totalPrice * 100 }]);
        await reserve(bob).expect(200);
    });

    it("records a failed refund", async () => {
        await reserve(alice).expect(200);
        const booking = await bookingOf(alice);
        await verify(alice, booking);
        t.gateway.failRefund = true;
        await alice.post(`/bookings/${booking._id}/cancel`).expect(302);
        assert.equal((await t.models.Booking.findById(booking._id)).refundStatus, "failed");
    });

    it("resumes checkout on the same order, unless the dates are gone", async () => {
        await reserve(alice).expect(200);
        const booking = await bookingOf(alice);
        await alice.get(`/bookings/${booking._id}/checkout`).expect(200);
        assert.equal((await bookingOf(alice)).razorpayOrderId, booking.razorpayOrderId);

        await t.models.BookedNight.updateMany({}, { expiresAt: new Date(Date.now() - 1000) });
        await reserve(bob).expect(200);
        await alice.get(`/bookings/${booking._id}/checkout`).expect(302);
        assert.equal(await status(booking._id), "cancelled");
    });
});
