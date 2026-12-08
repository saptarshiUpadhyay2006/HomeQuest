const Listing = require("../models/listing.js");
const ai = require("../services/aiFeatures.js");
const ExpressError = require("../utils/ExpressError.js");

const respond = (name, work) => async (req, res) => {
    let result;
    try {
        result = await work(req);
    } catch (err) {
        if (err.statusCode) return res.status(err.statusCode).json({ error: err.message });
        console.error(`${name} failed:`, err.message);
        return res.status(502).json({ error: "The AI service is unavailable right now. Please try again later." });
    }
    res.json(result);
};

const findListing = async (id, populate) => {
    const query = Listing.findById(id);
    const listing = await (populate ? query.populate(populate) : query);
    if (!listing) throw new ExpressError(404, "Listing not found");
    return listing;
};

module.exports.description = respond("Description writer", async req => {
    const details = req.body?.listing || {};
    if (!String(details.title || "").trim() || !String(details.location || "").trim()) {
        throw new ExpressError(400, "Add a title and location first.");
    }
    return { description: await ai.draftDescription(details) };
});

module.exports.ask = respond("Listing question", async req => {
    const question = typeof req.body?.question === "string" ? req.body.question.trim() : "";
    if (!question || question.length > 300) throw new ExpressError(400, "Ask a question of up to 300 characters.");
    return ai.answerQuestion(await findListing(req.params.id), question);
});

module.exports.photos = respond("Photo check", async req => {
    const listing = await findListing(req.params.id);
    return ai.checkPhotos(listing.images.map(image => image.url));
});

module.exports.reviewSummary = respond("Review summary", async req => {
    const listing = await findListing(req.params.id, "reviews");
    if (listing.reviews.length < ai.MIN_REVIEWS) throw new ExpressError(400, "Not enough reviews to summarise yet.");

    const basis = ai.summaryBasis(listing.reviews);
    const cached = listing.reviewSummary;
    if (cached?.basis === basis) return { liked: cached.liked, disliked: cached.disliked };

    const summary = await ai.summarizeReviews(listing.reviews);
    await Listing.updateOne({ _id: listing._id }, { reviewSummary: { basis, ...summary } });
    return summary;
});
