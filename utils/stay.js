// all dates are UTC midnight
const ExpressError = require("./ExpressError.js");
const { round, gstOn } = require("./tax.js");

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_NIGHTS = 90;

function parseDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const date = new Date(`${value}T00:00:00.000Z`);
    // catches things like 2027-02-30
    return !isNaN(date) && toDateString(date) === value ? date : null;
}

function toDateString(date) {
    return date.toISOString().slice(0, 10);
}

function nightsBetween(checkIn, checkOut) {
    const nights = [];
    for (let t = checkIn.getTime(); t < checkOut.getTime(); t += DAY_MS) {
        nights.push(new Date(t));
    }
    return nights;
}

function nightlyRate(listing, night) {
    const day = night.getUTCDay();
    return day === 5 || day === 6 ? listing.weekendPrice || listing.price : listing.price;
}

function priceFor(listing, nights) {
    return nights.reduce((total, night) => total + nightlyRate(listing, night), 0);
}

function quote(listing, nights) {
    const subtotal = priceFor(listing, nights);
    const tax = round(nights.reduce((sum, night) => sum + gstOn(nightlyRate(listing, night), listing.country), 0));
    return { subtotal, tax, total: round(subtotal + tax) };
}

function validateStay(checkInValue, checkOutValue, now = new Date()) {
    const checkIn = parseDate(checkInValue);
    const checkOut = parseDate(checkOutValue);
    if (!checkIn || !checkOut) throw new ExpressError(400, "Please choose check-in and check-out dates.");
    if (checkOut <= checkIn) throw new ExpressError(400, "Check-out date must be after Check-in date.");
    // 12h slack for users west of UTC
    const earliest = toDateString(new Date(now.getTime() - 12 * 60 * 60 * 1000));
    if (toDateString(checkIn) < earliest) throw new ExpressError(400, "Check-in date cannot be in the past.");
    if ((checkOut - checkIn) / DAY_MS > MAX_NIGHTS) {
        throw new ExpressError(400, `Stays are limited to ${MAX_NIGHTS} nights.`);
    }
    return { checkIn, checkOut, nights: nightsBetween(checkIn, checkOut) };
}

module.exports = { DAY_MS, MAX_NIGHTS, parseDate, toDateString, nightsBetween, priceFor, quote, validateStay };
