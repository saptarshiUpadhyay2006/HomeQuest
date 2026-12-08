const express=require("express");
const router=express.Router({mergeParams:true});
const wrapAsync=require("../utils/wrapAsync.js");
const ExpressError=require("../utils/ExpressError.js");
const Review=require("../models/review.js");
const Listing=require("../models/listing.js");
const{validateReview,isLoggedIn,isReviewAuthor}=require("../middleware.js")

const reviewController=require("../controllers/review.js");
const limits=require("../services/rateLimit.js");

router.post("/",
    isLoggedIn,limits.posting,validateReview,wrapAsync(reviewController.createReview));

router.delete(
    "/:reviewId",
    isLoggedIn,
    isReviewAuthor,
    wrapAsync(reviewController.destroyReview)
);

module.exports=router;
