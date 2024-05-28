import Joi from "joi";

/** Joi Validation Schema for shipment cancellation reasons data */
export const CancellationReasonSchema = Joi.object({
  reason: Joi.string().required(),

  other_reasons: Joi.when("reason", {
    is: "others",
    then: Joi.string().trim().required(),
    otherwise: Joi.string().trim().optional(),
  }).required(),

  shipment: Joi.string().trim().required(),
}).required();
