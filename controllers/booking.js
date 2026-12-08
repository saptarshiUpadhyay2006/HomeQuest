const Booking = require("../models/booking.js");
const Listing = require("../models/listing.js");
const PDFDocument = require("pdfkit");
const nodemailer = require("nodemailer");
const razorpay = require("../services/razorpay.js");
const reservations = require("../services/reservations.js");
const { validateStay, quote } = require("../utils/stay.js");
const { round } = require("../utils/tax.js");
const { escapeHtml } = require("../utils/html.js");

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    },
    // don't let a slow SMTP server hang the request
    connectionTimeout: 5000,
    greetingTimeout: 5000,
    socketTimeout: 10000
});

const DATES_TAKEN = "Sorry, those dates are no longer available. Please choose different dates.";

function renderCheckout(res, req, booking, listing) {
    res.render("bookings/checkout.ejs", {
        order: { id: booking.razorpayOrderId, amount: Math.round(booking.totalPrice * 100) },
        booking,
        listing,
        key_id: process.env.RAZORPAY_KEY_ID,
        user: req.user,
        title: `Checkout Booking - ${listing.title} | HomeQuest`
    });
}

async function createOrder(booking) {
    const order = await razorpay.client.orders.create({
        amount: Math.round(booking.totalPrice * 100), // paise
        currency: "INR",
        receipt: `receipt_${booking._id}`,
    });
    return order.id;
}

async function emailReceipt(bookingId) {
    const booking = await Booking.findById(bookingId).populate("listing").populate("user");
    if (booking && booking.listing && booking.user && booking.user.email) {
        await sendReceiptEmail(booking);
    }
}

module.exports.createBooking = async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing not found!");
        return res.redirect("/listings");
    }
    if (listing.owner && listing.owner.equals(req.user._id)) {
        req.flash("error", "You cannot book your own listing.");
        return res.redirect(`/listings/${id}`);
    }

    let stay;
    try {
        stay = validateStay(req.body.checkIn, req.body.checkOut);
    } catch (err) {
        req.flash("error", err.message);
        return res.redirect(`/listings/${id}`);
    }

    const guests = Number(req.body.guests || 1);
    const maxGuests = listing.maxGuests || 30;
    if (!Number.isInteger(guests) || guests < 1 || guests > maxGuests) {
        req.flash("error", `This place takes between 1 and ${maxGuests} guests.`);
        return res.redirect(`/listings/${id}`);
    }
    const price = quote(listing, stay.nights);

    // release the user's own abandoned hold first
    const abandoned = await Booking.find({ listing: id, user: req.user._id, paymentStatus: "pending" }, "_id");
    await Promise.all(abandoned.map(b => reservations.releaseNights(b._id)));

    const booking = new Booking({
        listing: listing._id,
        user: req.user._id,
        checkIn: stay.checkIn,
        checkOut: stay.checkOut,
        totalPrice: price.total,
        taxAmount: price.tax,
        guests,
        paymentStatus: "pending",
        expiresAt: new Date(Date.now() + reservations.HOLD_MS)
    });

    if (!(await reservations.claimNights(booking, booking.expiresAt))) {
        req.flash("error", DATES_TAKEN);
        return res.redirect(`/listings/${id}`);
    }

    try {
        booking.razorpayOrderId = await createOrder(booking);
        await booking.save();
    } catch (err) {
        console.error("Order creation failed:", err.error || err);
        await reservations.releaseNights(booking._id);
        req.flash("error", "Payment service failed. Please try again.");
        return res.redirect(`/listings/${id}`);
    }

    renderCheckout(res, req, booking, listing);
};

module.exports.verifyPayment = async (req, res) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
    const { bookingId } = req.params;

    const booking = await Booking.findById(bookingId);
    // order id has to be this booking's, otherwise one payment could be reused
    const genuine = booking
        && booking.user.equals(req.user._id)
        && booking.razorpayOrderId === razorpay_order_id
        && razorpay.isValidSignature(
            `${razorpay_order_id}|${razorpay_payment_id}`,
            razorpay_signature,
            process.env.RAZORPAY_KEY_SECRET
        );

    if (!genuine) {
        req.flash("error", "Payment verification failed.");
        return res.redirect("/bookings");
    }

    const result = await reservations.confirmPayment(booking._id, razorpay_payment_id);
    if (result === "confirmed") await emailReceipt(booking._id);

    if (result === "confirmed" || result === "already") {
        req.flash("success", "Payment successful! Your stay is booked.");
    } else if (result === "refund_failed") {
        req.flash("error", `Those dates were taken and the automatic refund failed. Contact support with booking ${booking._id}.`);
    } else {
        req.flash("error", "This booking could not be confirmed. Any payment taken is being refunded.");
    }
    res.redirect(`/bookings/${booking._id}`);
};

module.exports.razorpayWebhook = async (req, res) => {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!secret) return res.status(503).send("Webhook not configured");
    if (!Buffer.isBuffer(req.body)
        || !razorpay.isValidSignature(req.body, req.get("x-razorpay-signature"), secret)) {
        return res.status(400).send("Invalid signature");
    }

    const event = JSON.parse(req.body.toString("utf8"));
    const payment = event.payload?.payment?.entity;
    if (["payment.captured", "order.paid"].includes(event.event) && payment?.order_id) {
        const booking = await Booking.findOne({ razorpayOrderId: payment.order_id });
        if (booking && payment.amount === Math.round(booking.totalPrice * 100)) {
            const result = await reservations.confirmPayment(booking._id, payment.id);
            if (result === "confirmed") await emailReceipt(booking._id);
        }
    }
    res.json({ received: true });
};

module.exports.index = async (req, res) => {
    const bookings = await Booking.find({ user: req.user._id }).populate("listing").sort({ createdAt: -1 });
    res.render("bookings/index.ejs", { 
        bookings,
        title: "My Bookings | HomeQuest"
    });
};

module.exports.showBooking = async (req, res) => {
    const { bookingId } = req.params;
    const booking = await Booking.findById(bookingId).populate("listing").populate("user");
    if (!booking) {
        req.flash("error", "Booking not found!");
        return res.redirect("/bookings");
    }
    if (!booking.user._id.equals(req.user._id)) {
        req.flash("error", "You don't have permission to view this booking.");
        return res.redirect("/bookings");
    }
    res.render("bookings/show.ejs", { 
        booking,
        title: "Booking Details | HomeQuest"
    });
};

module.exports.cancelBooking = async (req, res) => {
    const { bookingId } = req.params;
    const booking = await Booking.findById(bookingId);
    
    if (!booking) {
        req.flash("error", "Booking not found!");
        return res.redirect("/bookings");
    }

    if (!booking.user.equals(req.user._id)) {
        req.flash("error", "You don't have permission to cancel this booking.");
        return res.redirect("/bookings");
    }

    const result = await reservations.cancel(booking);
    if (!result.cancelled) {
        req.flash("error", "This booking can no longer be cancelled.");
    } else if (result.refund === "failed") {
        req.flash("error", `Booking cancelled, but the refund failed. Contact support with booking ${booking._id}.`);
    } else if (result.refund === "processed") {
        req.flash("success", "Booking cancelled and a full refund has been initiated.");
    } else {
        req.flash("success", "Booking cancelled successfully.");
    }
    res.redirect(`/bookings/${bookingId}`);
};

module.exports.checkoutBooking = async (req, res) => {
    const { bookingId } = req.params;
    const booking = await Booking.findById(bookingId).populate("listing");
    
    if (!booking) {
        req.flash("error", "Booking not found!");
        return res.redirect("/bookings");
    }

    if (!booking.user.equals(req.user._id)) {
        req.flash("error", "You don't have permission to checkout this booking.");
        return res.redirect("/bookings");
    }

    if (booking.paymentStatus !== "pending" || !booking.listing) {
        req.flash("error", "This booking is already processed.");
        return res.redirect(`/bookings/${bookingId}`);
    }

    const expiresAt = new Date(Date.now() + reservations.HOLD_MS);
    const nightsOf = { _id: booking._id, listing: booking.listing._id, checkIn: booking.checkIn, checkOut: booking.checkOut };
    if (booking.checkIn < new Date(Date.now() - 36 * 60 * 60 * 1000)
        || !(await reservations.claimNights(nightsOf, expiresAt))) {
        await Booking.updateOne({ _id: booking._id, paymentStatus: "pending" }, { paymentStatus: "cancelled" });
        req.flash("error", DATES_TAKEN);
        return res.redirect(`/bookings/${bookingId}`);
    }

    try {
        // reuse the order, they may already have paid on it
        if (!booking.razorpayOrderId) booking.razorpayOrderId = await createOrder(booking);
        booking.expiresAt = expiresAt;
        await booking.save();
    } catch (err) {
        console.error("Order creation failed:", err.error || err);
        req.flash("error", "Payment service failed. Please try again.");
        return res.redirect(`/bookings/${bookingId}`);
    }

    renderCheckout(res, req, booking, booking.listing);
};

function buildPdfContent(doc, booking) {
    doc.fillColor("#fe424d").fontSize(25).text("HomeQuest", { align: "right" });
    doc.fillColor("#444444").fontSize(10).text("Luxury Living, Everywhere.", { align: "right" });
    doc.moveDown();

    doc.fillColor("#000000").fontSize(20).text("Booking Receipt", 50, 100);
    doc.fontSize(10).text(`Booking ID: ${booking._id}`, 50, 130);
    doc.text(`Date of Issue: ${new Date().toLocaleDateString()}`, 50, 145);
    doc.moveDown();

    doc.moveTo(50, 170).lineTo(550, 170).stroke();

    doc.fontSize(12).text("Guest Details", 50, 190, { underline: true });
    doc.fontSize(10).text(`Name: ${booking.user.username}`, 50, 210);
    doc.text(`Email: ${booking.user.email}`, 50, 225);

    doc.fontSize(12).text("Property Details", 300, 190, { underline: true });
    doc.fontSize(10).text(booking.listing.title, 300, 210);
    doc.text(`${booking.listing.location}, ${booking.listing.country}`, 300, 225);
    doc.moveDown();

    doc.rect(50, 260, 500, 20).fill("#f5f5f5").stroke("#f5f5f5");
    doc.fillColor("#000000").fontSize(10).text("Stay Dates", 60, 265);
    doc.text("Description", 200, 265);
    doc.text("Amount", 480, 265);

    const checkIn = booking.checkIn.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const checkOut = booking.checkOut.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    doc.text(`${checkIn} - ${checkOut}`, 60, 290);
    doc.text(`Accommodation at ${booking.listing.title}`, 200, 290);
    const tax = booking.taxAmount || 0;
    doc.text(`INR ${round(booking.totalPrice - tax).toLocaleString("en-IN")}`, 480, 290);
    if (tax) {
        doc.text("GST", 200, 305);
        doc.text(`INR ${tax.toLocaleString("en-IN")}`, 480, 305);
    }

    doc.moveTo(50, 320).lineTo(550, 320).stroke();
    doc.fontSize(15).text("Total Paid:", 350, 340);
    doc.fontSize(15).text(`INR ${booking.totalPrice.toLocaleString("en-IN")}`, 480, 340, { align: "right" });

    if(booking.razorpayPaymentId) {
        doc.fontSize(8).fillColor("#777777").text(`Payment Reference: ${booking.razorpayPaymentId}`, 50, 370);
    }

    doc.fontSize(10).fillColor("#777777").text(
        "If you have any questions about this receipt, please contact HomeQuest Support.",
        50,
        700,
        { align: "center", width: 500 }
    );
}

function generatePdfBuffer(booking) {
    return new Promise((resolve, reject) => {
        try {
            const doc = new PDFDocument({ margin: 50 });
            let buffers = [];
            doc.on('data', buffers.push.bind(buffers));
            doc.on('end', () => {
                resolve(Buffer.concat(buffers));
            });
            doc.on('error', (err) => {
                reject(err);
            });
            buildPdfContent(doc, booking);
            doc.end();
        } catch (err) {
            reject(err);
        }
    });
}

async function sendReceiptEmail(booking) {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.warn("Nodemailer: EMAIL_USER or EMAIL_PASS environment variables are not set. Skipping receipt email.");
        return;
    }

    try {
        const pdfBuffer = await generatePdfBuffer(booking);
        const checkInStr = booking.checkIn.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        const checkOutStr = booking.checkOut.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

        const mailOptions = {
            from: `"HomeQuest Stays" <${process.env.EMAIL_USER}>`,
            to: booking.user.email,
            subject: `Booking Confirmed: ${booking.listing.title}`,
            html: `
                <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 10px rgba(0,0,0,0.05);">
                    <div style="background-color: #fe424d; padding: 20px; text-align: center; color: white;">
                        <h1 style="margin: 0; font-size: 24px;">Booking Confirmed!</h1>
                    </div>
                    <div style="padding: 20px;">
                        <p>Hi <strong>${escapeHtml(booking.user.username)}</strong>,</p>
                        <p>Thank you for booking your stay with HomeQuest. Your payment was successful, and your stay is confirmed.</p>
                        
                        <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin-bottom: 20px;">
                            <h3 style="margin-top: 0; color: #fe424d;">Stay Details</h3>
                            <p style="margin: 5px 0;"><strong>Property:</strong> ${escapeHtml(booking.listing.title)}</p>
                            <p style="margin: 5px 0;"><strong>Location:</strong> ${escapeHtml(booking.listing.location)}, ${escapeHtml(booking.listing.country)}</p>
                            <p style="margin: 5px 0;"><strong>Dates:</strong> ${checkInStr} to ${checkOutStr}</p>
                            <p style="margin: 5px 0;"><strong>Total Paid:</strong> INR ${booking.totalPrice.toLocaleString("en-IN")}</p>
                            <p style="margin: 5px 0;"><strong>Booking ID:</strong> <span style="font-family: monospace; font-size: 13px;">${booking._id}</span></p>
                        </div>
                        
                        <p>We have attached your PDF receipt to this email for your records.</p>
                        
                        <p style="margin-bottom: 0;">Warm regards,<br><strong>The HomeQuest Team</strong></p>
                    </div>
                    <div style="background-color: #f0f0f0; padding: 15px; text-align: center; font-size: 12px; color: #777; border-top: 1px solid #e0e0e0;">
                        This is an automated receipt for your booking at HomeQuest.
                    </div>
                </div>
            `,
            attachments: [
                {
                    filename: `Receipt_${booking._id}.pdf`,
                    content: pdfBuffer,
                    contentType: 'application/pdf'
                }
            ]
        };

        const info = await transporter.sendMail(mailOptions);
        console.log(`Receipt email sent successfully to ${booking.user.email}: ${info.messageId}`);
    } catch (error) {
        console.error("Error sending receipt email via Nodemailer:", error);
    }
}

module.exports.generateReceipt = async (req, res) => {
    const { bookingId } = req.params;
    const booking = await Booking.findById(bookingId).populate("listing").populate("user");

    if (!booking) {
        req.flash("error", "Booking not found!");
        return res.redirect("/bookings");
    }

    if (!booking.user._id.equals(req.user._id)) {
        req.flash("error", "You don't have permission to download this receipt.");
        return res.redirect("/bookings");
    }

    if (booking.paymentStatus !== "paid") {
        req.flash("error", "Receipt is only available for successful payments.");
        return res.redirect(`/bookings/${bookingId}`);
    }

    const doc = new PDFDocument({ margin: 50 });
    const filename = `Receipt_${bookingId}.pdf`;

    res.setHeader('Content-disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-type', 'application/pdf');

    doc.pipe(res);
    buildPdfContent(doc, booking);
    doc.end();
};

