const mongoose = require("mongoose");
const Schema = mongoose.Schema;

// one doc per taken night. the unique index is what stops double booking
const bookedNightSchema = new Schema({
    listing: { type: Schema.Types.ObjectId, ref: "listing", required: true },
    night: { type: Date, required: true },
    booking: { type: Schema.Types.ObjectId, ref: "Booking" },
    blocked: Boolean,
    blockId: Schema.Types.ObjectId,
    expiresAt: Date
});

bookedNightSchema.index({ listing: 1, night: 1 }, { unique: true });
bookedNightSchema.index({ booking: 1 });
bookedNightSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model("BookedNight", bookedNightSchema);
