const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const bookingSchema = new Schema({
    listing: {
        type: Schema.Types.ObjectId,
        ref: "listing",
        required: true
    },
    user: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    checkIn: {
        type: Date,
        required: true
    },
    checkOut: {
        type: Date,
        required: true
    },
    totalPrice: {
        type: Number,
        required: true
    },
    taxAmount: Number,
    guests: Number,
    paymentStatus: {
        type: String,
        enum: ["pending", "paid", "failed", "cancelled"],
        default: "pending"
    },
    razorpayOrderId: {
        type: String
    },
    razorpayPaymentId: {
        type: String
    },
    expiresAt: Date,
    refundStatus: {
        type: String,
        enum: ["processing", "processed", "failed"]
    },
    refundId: String,
    createdAt: {
        type: Date,
        default: Date.now
    }
});

bookingSchema.index({ listing: 1, paymentStatus: 1, checkOut: 1 });
bookingSchema.index({ user: 1, createdAt: -1 });
bookingSchema.index({ razorpayOrderId: 1 });

module.exports = mongoose.model("Booking", bookingSchema);
