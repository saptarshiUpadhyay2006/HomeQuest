const express = require("express");
const router = express.Router();
const bookingController = require("../controllers/booking.js");
const { isLoggedIn } = require("../middleware.js");
const wrapAsync = require("../utils/wrapAsync.js");

router.get("/", isLoggedIn, wrapAsync(bookingController.index));

router.get("/:bookingId", isLoggedIn, wrapAsync(bookingController.showBooking));

router.post("/:bookingId/cancel", isLoggedIn, wrapAsync(bookingController.cancelBooking));

router.get("/:bookingId/checkout", isLoggedIn, wrapAsync(bookingController.checkoutBooking));

router.get("/:bookingId/receipt", isLoggedIn, wrapAsync(bookingController.generateReceipt));

module.exports = router;
