// one-off upgrade for old data: npm run migrate -- --allow-remote
const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env"), quiet: true });
const Listing = require("../models/listing.js");
const Booking = require("../models/booking.js");
const BookedNight = require("../models/bookedNight.js");
const Review = require("../models/review.js");
const RateLimit = require("../models/rateLimit.js");
const guardDb = require("../utils/guardDb.js");
const { tokenize } = require("../utils/search.js");
const { withTax } = require("../utils/tax.js");

async function migrate() {
    const stale = await Listing.find({
        $or: [{ "searchTerms.0": { $exists: false } }, { finalPrice: null, price: { $ne: null } }]
    }, "title location country price").lean();
    if (stale.length) {
        await Listing.bulkWrite(stale.map(l => ({
            updateOne: {
                filter: { _id: l._id },
                update: {
                    searchTerms: [...new Set(tokenize(`${l.title || ""} ${l.location || ""} ${l.country || ""}`))],
                    ...(l.price != null && { finalPrice: withTax(l.price, l.country) })
                }
            }
        })));
    }
    for (const model of [Listing, Booking, BookedNight, Review, RateLimit]) await model.createIndexes();

    const paid = await Booking.find({ paymentStatus: "paid" }, "listing checkIn checkOut").sort({ listing: 1, checkIn: 1 }).lean();
    const overlaps = paid.filter((b, i) => paid.some((a, j) => j < i
        && String(a.listing) === String(b.listing) && a.checkOut > b.checkIn));
    return { backfilled: stale.length, overlaps: overlaps.map(b => String(b._id)) };
}

module.exports = migrate;

if (require.main === module) {
    (async () => {
        guardDb(process.env.ATLASDB_URL);
        await mongoose.connect(process.env.ATLASDB_URL);
        const result = await migrate();
        console.log(`Updated search fields on ${result.backfilled} listings and built indexes.`);
        if (result.overlaps.length) {
            console.log("Paid bookings overlapping an earlier paid booking (resolve by hand):", result.overlaps.join(", "));
        }
        await mongoose.disconnect();
    })().catch(err => {
        console.error(err.message);
        process.exit(1);
    });
}
