const { rateLimit } = require("express-rate-limit");
const RateLimit = require("../models/rateLimit.js");
const ExpressError = require("../utils/ExpressError.js");

class MongoRateStore {
    constructor(prefix) {
        this.prefix = prefix;
    }

    init({ windowMs }) {
        this.windowMs = windowMs;
    }

    async increment(key, retried = false) {
        const now = new Date();
        const live = { $gt: ["$resetAt", now] };
        try {
            const doc = await RateLimit.findOneAndUpdate(
                { _id: this.prefix + key },
                [{
                    $set: {
                        hits: { $cond: [live, { $add: ["$hits", 1] }, 1] },
                        resetAt: { $cond: [live, "$resetAt", new Date(now.getTime() + this.windowMs)] }
                    }
                }],
                { upsert: true, new: true }
            );
            return { totalHits: doc.hits, resetTime: doc.resetAt };
        } catch (err) {
            // two first requests raced
            if (err.code === 11000 && !retried) return this.increment(key, true);
            throw err;
        }
    }

    async decrement(key) {
        await RateLimit.updateOne({ _id: this.prefix + key, hits: { $gt: 0 } }, { $inc: { hits: -1 } });
    }

    async resetKey(key) {
        await RateLimit.deleteOne({ _id: this.prefix + key });
    }
}

const byUser = req => String(req.user._id);

function limiter(name, limit, minutes, options = {}) {
    return rateLimit({
        windowMs: minutes * 60 * 1000,
        limit,
        standardHeaders: "draft-8",
        legacyHeaders: false,
        store: new MongoRateStore(`${name}:`),
        passOnStoreError: true,
        handler: (req, res, next) => next(new ExpressError(429, "Too many attempts. Please wait a while and try again.")),
        ...options
    });
}

module.exports = {
    login: limiter("login", 20, 15),
    signup: limiter("signup", 10, 60),
    aiSearch: limiter("ai-search", 20, 10),
    ai: limiter("ai", 30, 10),
    aiDaily: limiter("ai-daily", 1000, 24 * 60, { keyGenerator: () => "all" }),
    posting: limiter("posting", 30, 60, { keyGenerator: byUser }),
    inquiry: limiter("inquiry", 5, 60, { keyGenerator: byUser }),
    booking: limiter("booking", 30, 15, { keyGenerator: byUser })
};
