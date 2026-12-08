const mongoose=require("mongoose");
const Schema=mongoose.Schema;
const Review=require("./review.js");
const { CATEGORIES, tokenize } = require("../utils/search.js");
const { withTax } = require("../utils/tax.js");

const listingSchema=new Schema({
    title:{
        type:String,
        required:true,
    },
    description:String,
    images: [{
        url: String,
        filename: String,
    }],
    price: Number,
    weekendPrice: Number,
    location: String,
    country: String,
    category: {
        type: String,
        enum: CATEGORIES
    },
    amenities: [String],
    maxGuests: { type: Number, min: 1, max: 30 },
    bedrooms: { type: Number, min: 0, max: 20 },
    finalPrice: Number,
    searchTerms: { type: [String], select: false },
    reviewSummary: {
        basis: String,
        liked: [String],
        disliked: [String]
    },
    isMock: { type: Boolean, select: false },
    reviews: [{
        type: Schema.Types.ObjectId,
        ref: "Review",
    }],
    owner: {
        type:Schema.Types.ObjectId,
        ref:"User",
    },
    geometry: {
        type: {
          type: String, 
          enum: ['Point'],
          required: true
        },
        coordinates: {
          type: [Number],
          required: true
        }
      }
}, { timestamps: true });

listingSchema.index({ searchTerms: 1 });
listingSchema.index({ category: 1, finalPrice: 1 });
listingSchema.index({ finalPrice: 1 });
listingSchema.index({ owner: 1 });
listingSchema.index({ geometry: "2dsphere" });

listingSchema.pre("validate", function () {
    this.searchTerms = [...new Set(tokenize(`${this.title || ""} ${this.location || ""} ${this.country || ""}`))];
    this.finalPrice = this.price == null ? undefined : withTax(this.price, this.country);
});

listingSchema.post("findOneAndDelete",async(listing)=>{
    if(listing)
    {
        await Review.deleteMany({_id:{$in:listing.reviews}});
    }   
});

const Listing=mongoose.model("listing",listingSchema);
module.exports=Listing;
