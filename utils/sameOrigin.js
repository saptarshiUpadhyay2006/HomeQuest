// CSRF check: writes must come from our own pages
const ExpressError = require("./ExpressError.js");

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

function isOwnOrigin(req) {
    const site = req.get("sec-fetch-site");
    if (site) return site === "same-origin" || site === "none";
    const origin = req.get("origin");
    if (!origin) return true;
    try {
        return new URL(origin).host === req.get("host");
    } catch {
        return false;
    }
}

module.exports = (req, res, next) => {
    if (SAFE_METHODS.has(req.method) || isOwnOrigin(req)) return next();
    next(new ExpressError(403, "This request came from another site and was blocked."));
};
