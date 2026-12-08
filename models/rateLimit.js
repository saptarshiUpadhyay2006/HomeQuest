const mongoose = require("mongoose");

// kept in the db since serverless instances don't share memory
const rateLimitSchema = new mongoose.Schema({
    _id: String,
    hits: Number,
    resetAt: Date
}, { versionKey: false });

rateLimitSchema.index({ resetAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model("RateLimit", rateLimitSchema);
