import Joi from "joi";

import { ShipmentEventPayload, NewShipmentPayload } from "../../types";
import { package_category } from "../../library";

/**
 * Joi Validation Schema to validate a new shipment payload using the `validate` validation middleware
 */
export const NewShipmentValidationSchema = Joi.object<NewShipmentPayload>({
  status: Joi.string()
    .valid("pending", "ongoing", "cancelled", "delivered")
    .default("pending"),

  payment: Joi.object({
    payer: Joi.string().valid("sender", "receiver").default("sender"),
    method: Joi.string()
      .valid("cash", "bank transfer", "card")
      .default("bank transfer"),
  }),

  description: Joi.string().trim().min(10).required(),

  package_category: Joi.string()
    .valid(...package_category)
    .required(),

  other_category: Joi.when("package_category", {
    is: "others",
    then: Joi.string().trim().required(),
    otherwise: Joi.string().trim().optional(),
  }),

  sender: Joi.object({
    name: Joi.string().trim().required(),
    phone: Joi.string().trim().required(),
    sender_address: Joi.string().trim().required(),

    email: Joi.string().email({ minDomainSegments: 2 }).optional(),
    landmark: Joi.string().trim().optional(),
  }).required(),

  receiver: Joi.object({
    name: Joi.string().trim().required(),
    phone: Joi.string().trim().required(),
    receiver_address: Joi.string().trim().required(),

    email: Joi.string().email({ minDomainSegments: 2 }).optional(),
    landmark: Joi.string().trim().optional(),
  }).required(),

  tracking_number: Joi.string().trim().min(10).max(10).required(),

  termsOfService: Joi.boolean().valid(true).required(),
})
  .unknown(false)
  .required();

/**
 * Joi Validation Schema to validate a new shipment event using the `validate` validation middleware
 */
export const NewEventValidationSchema = Joi.object<ShipmentEventPayload>({
  description: Joi.string().trim().min(10).required(),

  timestamp: Joi.date().required(),

  current_location: Joi.string().trim(),
})
  .unknown(false)
  .required();
