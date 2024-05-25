import Joi from "joi";

/** Joi Validation Schema for review data */
export const ReviewRiderDataSchema = Joi.object({
  rating: Joi.number().min(0).max(5).required(),
  description: Joi.string().required(),
  shipment: Joi.string().required(),
}).required();
