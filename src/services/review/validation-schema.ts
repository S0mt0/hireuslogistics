import Joi from "joi";

/** Joi Validation Schema for a report data */
export const ReportRiderDataSchema = Joi.object({
  message: Joi.string().trim().min(10).required(),
  reportee: Joi.string().required(),
}).required();
