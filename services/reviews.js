const Booking = require("../models/booking.js");
const Review = require("../models/review.js");

async function reviewBlocker(listing, user) {
    if (String(listing.owner?._id ?? listing.owner) === String(user._id)) {
        return "You cannot review your own listing.";
    }
    const stayed = await Booking.exists({
        listing: listing._id,
        user: user._id,
        paymentStatus: "paid",
        checkOut: { $lte: new Date() }
    });
    if (!stayed) return "You can review this place after completing a stay here.";
    if (await Review.exists({ _id: { $in: listing.reviews }, author: user._id })) {
        return "You have already reviewed this place.";
    }
    return null;
}

module.exports = { reviewBlocker };
