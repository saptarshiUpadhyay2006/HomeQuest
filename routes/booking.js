const express = require("express");
const router = express.Router({ mergeParams: true });
const bookingController = require("../controllers/booking.js");
const { isLoggedIn } = require("../middleware.js");
const wrapAsync = require("../utils/wrapAsync.js");
const limits = require("../services/rateLimit.js");

router.post("/", isLoggedIn, limits.booking, wrapAsync(bookingController.createBooking));

router.post("/verify/:bookingId", isLoggedIn, wrapAsync(bookingController.verifyPayment));

module.exports = router;
