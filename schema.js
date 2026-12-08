const Joi = require('joi');
const { CATEGORIES, AMENITIES } = require('./utils/search.js');

module.exports.listingSchema = Joi.object({
    listing: Joi.object({
      title: Joi.string().required(),
      description: Joi.string().required(),
      location: Joi.string().required(),
      country: Joi.string().required(),
      price: Joi.number().required().min(0),
      weekendPrice: Joi.number().min(0).allow(null, ""),
      category: Joi.string().valid(...CATEGORIES).required(),
      images: Joi.array().items(
        Joi.object({
          url: Joi.string().uri().allow("", null),
          filename: Joi.string().allow("", null)
        })
      ),
      amenities: Joi.array().items(Joi.string().valid(...AMENITIES)).default([]),
      maxGuests: Joi.number().integer().min(1).max(30).allow(null, ""),
      bedrooms: Joi.number().integer().min(0).max(20).allow(null, "")
    }).required()
  });
  

module.exports.reviewSchema = Joi.object({
    review:Joi.object({
        rating:Joi.number().required().min(1).max(5),
        comment:Joi.string().required(),
    }).required()
});

