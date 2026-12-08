const Listing=require("../models/listing");
const Review=require("../models/review");
const ExpressError=require("../utils/ExpressError.js");
const { reviewBlocker }=require("../services/reviews.js");
const { contentProblem }=require("../services/aiFeatures.js");

module.exports.createReview = async (req, res) => {
    const listing = await Listing.findById(req.params.id);
    if (!listing) throw new ExpressError(404, "Listing not found");

    const back = `/listings/${listing._id}`;
    const blocker = await reviewBlocker(listing, req.user);
    if (blocker) {
        req.flash("error", blocker);
        return res.redirect(back);
    }

    const problem = await contentProblem("review", req.body.review.comment);
    // error page instead of redirect so Back keeps what they typed
    if (problem) throw new ExpressError(400, problem);

    const review = new Review({ ...req.body.review, author: req.user._id, listing: listing._id });
    try {
        await review.save();
    } catch (err) {
        if (err.code !== 11000) throw err;
        req.flash("error", "You have already reviewed this place.");
        return res.redirect(back);
    }
    await Listing.updateOne({ _id: listing._id }, { $push: { reviews: review._id } });
    req.flash("success", "New Review Created!");
    res.redirect(back);
};

module.exports.destroyReview=async(req,res)=>{
    let {id,reviewId}=req.params;
    await Listing.findByIdAndUpdate(id,{$pull:{reviews:reviewId}})
    await Review.findByIdAndDelete(reviewId);
    req.flash("success","Review deleted!");
    res.redirect(`/listings/${id}`);
};
