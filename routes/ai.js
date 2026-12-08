const express = require("express");
const router = express.Router();
const aiController = require("../controllers/ai.js");
const gemini = require("../services/gemini.js");
const limits = require("../services/rateLimit.js");
const { isLoggedIn, isOwner } = require("../middleware.js");
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");

const available = (req, res, next) => next(gemini.enabled() ? undefined : new ExpressError(404, "AI features are not configured"));
const guard = [available, limits.ai, limits.aiDaily];

router.post("/ai/description", isLoggedIn, ...guard, wrapAsync(aiController.description));
router.post("/listings/:id/ask", ...guard, wrapAsync(aiController.ask));
router.post("/listings/:id/review-summary", ...guard, wrapAsync(aiController.reviewSummary));
router.post("/listings/:id/photo-check", isLoggedIn, wrapAsync(isOwner), ...guard, wrapAsync(aiController.photos));

module.exports = router;
