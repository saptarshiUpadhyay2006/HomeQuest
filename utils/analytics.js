const { DAY_MS, toDateString, nightsBetween } = require("./stay.js");
const { round } = require("./tax.js");

const WINDOW_DAYS = 30;

const percent = (part, whole) => (whole > 0 ? Math.round((part / whole) * 100) : null);

function hostStats(listings, bookings, unavailable, now = new Date()) {
    const today = new Date(`${toDateString(now)}T00:00:00.000Z`);
    const range = (from, days) => Array.from({ length: days }, (_, i) => toDateString(new Date(from.getTime() + i * DAY_MS)));
    const past = range(new Date(today - WINDOW_DAYS * DAY_MS), WINDOW_DAYS);
    const upcoming = range(today, WINDOW_DAYS);

    const rows = listings.map(listing => {
        const own = bookings.filter(b => String(b.listing?._id ?? b.listing) === String(listing._id));
        const paid = own.filter(b => b.paymentStatus === "paid");
        const sold = new Set(paid.flatMap(b => nightsBetween(b.checkIn, b.checkOut).map(toDateString)));
        const blocked = new Set();
        const held = new Set();
        for (const record of unavailable) {
            if (String(record.listing) !== String(listing._id)) continue;
            if (record.blocked) blocked.add(toDateString(record.night));
            else if (record.expiresAt > now) held.add(toDateString(record.night));
        }
        const occupancy = days => percent(
            days.filter(d => sold.has(d)).length,
            days.filter(d => !blocked.has(d)).length
        );
        const earnings = round(paid.reduce((sum, b) => sum + b.totalPrice - (b.taxAmount || 0), 0));
        return {
            listing,
            earnings,
            bookings: paid.length,
            cancelled: own.filter(b => b.paymentStatus === "cancelled").length,
            nightlyAverage: sold.size ? Math.round(earnings / sold.size) : null,
            occupancyPast: occupancy(past),
            occupancyNext: occupancy(upcoming),
            calendar: upcoming.map(date => ({
                date,
                state: sold.has(date) ? "booked" : blocked.has(date) ? "blocked" : held.has(date) ? "held" : "free"
            }))
        };
    });

    return { rows, days: upcoming };
}

function blockedRanges(unavailable) {
    const nights = unavailable
        .filter(r => r.blocked)
        .map(r => ({ listing: String(r.listing), time: r.night.getTime() }))
        .sort((a, b) => a.listing.localeCompare(b.listing) || a.time - b.time);
    const ranges = [];
    for (const { listing, time } of nights) {
        const last = ranges[ranges.length - 1];
        if (last && last.listing === listing && Date.parse(last.to) === time) {
            last.to = toDateString(new Date(time + DAY_MS));
        } else {
            ranges.push({ listing, from: toDateString(new Date(time)), to: toDateString(new Date(time + DAY_MS)) });
        }
    }
    return ranges;
}

module.exports = { WINDOW_DAYS, hostStats, blockedRanges };
