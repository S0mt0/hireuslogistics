import Joi from "joi";

/** Joi Validation Schema for new business category data */
export const BusinessCategorySchema = Joi.object({
  business_categories: Joi.array()
    .items(Joi.string().trim().required())
    .required(),
}).required();

/** Joi Validation Schema for new package category data */
export const PackageCategorySchema = Joi.object({
  package_categories: Joi.array()
    .items(Joi.string().trim().required())
    .required(),
}).required();

/** Joi Validation Schema for shipment cancellation reasons */
export const CancellationReasonSchema = Joi.object({
  cancellation_reasons: Joi.array()
    .items(Joi.string().trim().required())
    .required(),
}).required();
