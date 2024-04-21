import Joi from "joi";
import { cancellationReasons } from "../../library";

/** Joi Validation Schema for shipment cancellation reasons data */
export const CancellationReasonSchema = Joi.object({
  reason: Joi.string()
    .valid(...cancellationReasons)
    .required(),

  other_reasons: Joi.when("reason", {
    is: "others",
    then: Joi.string().trim().required(),
    otherwise: Joi.string().trim().optional(),
  }).required(),

  shipment: Joi.string().trim().required(),
}).required();
