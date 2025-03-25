import Joi from "joi";

import { allowedPaymentMethods, allowedShipmentStati } from "../../../library";

/** Joi Validation Schema for a new shipment request */
export const NewShipmentDataSchema = Joi.object({
  payment: Joi.object({
    payer: Joi.string().valid("sender", "receiver").default("receiver"),
    method: Joi.string()
      .valid(...allowedPaymentMethods)
      .default("cash"),
  }),

  description: Joi.string().trim().min(5).max(20).required(),

  package_category: Joi.string().required(),

  other_category: Joi.when("package_category", {
    is: "others",
    then: Joi.string().trim().required(),
    otherwise: Joi.string().trim().optional(),
  }),

  dropoff_location: Joi.object({
    country: Joi.string().default("Nigeria"),

    state: Joi.string().required(),

    address_text: Joi.string().trim(),

    latitude: Joi.number().required(),

    longitude: Joi.number().required(),
  }).required(),

  pickup_location: Joi.object({
    country: Joi.string().default("Nigeria"),

    state: Joi.string().required(),

    address_text: Joi.string().trim(),

    latitude: Joi.number().required(),

    longitude: Joi.number().required(),
  }).required(),

  sender: Joi.object({
    name: Joi.string().trim().required().min(3).max(20),

    phone: Joi.string().trim().required().min(3).max(20),

    // email: Joi.string().email({ minDomainSegments: 2 }).optional(),
  }).required(),

  receiver: Joi.object({
    name: Joi.string().trim().required().min(3).max(20),

    phone: Joi.string().trim().required().min(3).max(15),

    // email: Joi.string().email({ minDomainSegments: 2 }).optional(),
  }).required(),

  terms_of_service: Joi.boolean().valid(true).required(),

  rider: Joi.string().hex().length(24).optional(),

  deliveryType: Joi.string().trim(),
}).required();

/** Joi Validation Schema for updating a shipment*/
export const UpdateShipmentDataSchema = Joi.object({
  payment: Joi.object({
    payer: Joi.string().valid("sender", "receiver"),
    method: Joi.string(),
  }),

  description: Joi.string().trim().min(10).max(20),

  package_category: Joi.string(),

  other_category: Joi.when("package_category", {
    is: "others",
    then: Joi.string().trim().required(),
    otherwise: Joi.string().trim().optional(),
  }),

  dropoff_location: Joi.object({
    location: Joi.object({
      type: Joi.string().default("Point"),
      coordinates: Joi.array<number>().required(),
    }),

    country: Joi.string().default("Nigeria"),

    state: Joi.string(),
    address_text: Joi.string().trim(),

    latitude: Joi.number(),

    longitude: Joi.number(),
  }),

  pickup_location: Joi.object({
    location: Joi.object({
      type: Joi.string().default("Point"),
      coordinates: Joi.array<number>().required(),
    }),

    country: Joi.string().default("Nigeria"),

    state: Joi.string(),
    address_text: Joi.string().trim(),

    latitude: Joi.number(),

    longitude: Joi.number(),
  }),

  sender: Joi.object({
    name: Joi.string().trim().min(3).max(20),

    phone: Joi.string().trim().min(3).max(15),

    // email: Joi.string().email({ minDomainSegments: 2 }),
  }),

  receiver: Joi.object({
    name: Joi.string().trim().min(3).max(20),

    phone: Joi.string().trim().min(3).max(15),

    // email: Joi.string().email({ minDomainSegments: 2 }),
  }),

  rider: Joi.string().hex().length(24).optional(),

  status: Joi.string().valid(...allowedShipmentStati),

  deliveryType: Joi.string().valid("standard", "express").default("standard"),
})
  .unknown(true)
  .required();

/** Joi Validation Schema for review data */
export const ReviewShipmentSchema = Joi.object({
  rating: Joi.number().min(0).max(5).required(),
  description: Joi.string().required(),
}).required();

/** Joi Validation Schema for shipment cancellation reasons data */
export const CancellationReasonSchema = Joi.object({
  reason: Joi.string().required(),

  other_reasons: Joi.when("reason", {
    is: "others",
    then: Joi.string().trim().required(),
    otherwise: Joi.string().trim().optional(),
  }).required(),
}).required();

export const InitiateShipmentSchema = Joi.object({
  amount: Joi.string().required(),
  shipmentId: Joi.string().required(),
  tracking_number: Joi.string().required(),
  redirect_url: Joi.string().required(),
});

export const PaymentCallbackSchema = Joi.object({
  status: Joi.string().required(),
  tx_ref: Joi.string().required(),
  transaction_id: Joi.string().required(),
});
