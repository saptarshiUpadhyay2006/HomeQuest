const Razorpay = require("razorpay");
const crypto = require("crypto");

const client = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
});

function isValidSignature(payload, signature, secret) {
    if (!secret || typeof signature !== "string") return false;
    const expected = Buffer.from(crypto.createHmac("sha256", secret).update(payload).digest("hex"));
    const received = Buffer.from(signature);
    return expected.length === received.length && crypto.timingSafeEqual(expected, received);
}

module.exports = { client, isValidSignature };
