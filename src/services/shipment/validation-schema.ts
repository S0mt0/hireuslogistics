import Joi from "joi";

import { ShipmentEventPayload, NewShipmentPayload } from "../../types";
import {
  allowedPaymentMethods,
  ng_states,
  package_category,
  supportedDistanceUnits,
  supported_countries,
} from "../../library";

/**
 * Joi Validation Schema to validate a new shipment payload using the `validate` validation middleware
 */
export const NewShipmentValidationSchema = Joi.object<NewShipmentPayload>({
  payment: Joi.object({
    payer: Joi.string().valid("sender", "receiver").default("sender"),
    method: Joi.string()
      .valid(...allowedPaymentMethods)
      .default("bank transfer"),
  }).required(),

  description: Joi.string().trim().min(10).required(),

  package_category: Joi.string()
    .valid(...package_category)
    .required(),

  other_category: Joi.when("package_category", {
    is: "others",
    then: Joi.string().trim().required(),
    otherwise: Joi.string().trim().optional(),
  }),

  dropoff_location: Joi.object({
    location: Joi.object({
      coordinates: Joi.array<number>().required(),
    }).required(),
    country: Joi.string()
      .valid(...supported_countries)
      .required(),
    state: Joi.string()
      .valid(...ng_states)
      .required(),
    label: Joi.string().trim(),
    latitude: Joi.number().required(),
    longitude: Joi.number().required(),
  }).required(),

  cost_factor: Joi.object({
    distance: Joi.object({
      unit: Joi.string()
        .valid(...supportedDistanceUnits)
        .default("km")
        .required(),

      value: Joi.number().default(5).required(),
    }).required(),

    duration: Joi.object({
      hour: Joi.number().default(0),
      minute: Joi.number().default(45).required(),
      second: Joi.number().default(0),
    }),
  }).required(),

  pickup_location: Joi.object({
    location: Joi.object({
      coordinates: Joi.array<number>().required(),
    }).required(),
    country: Joi.string()
      .valid(...supported_countries)
      .required(),
    state: Joi.string()
      .valid(...ng_states)
      .required(),
    label: Joi.string().trim(),
    latitude: Joi.number().required(),
    longitude: Joi.number().required(),
  }).required(),

  sender: Joi.object({
    name: Joi.string().trim().required(),
    phone: Joi.string().trim().required(),

    email: Joi.string().email({ minDomainSegments: 2 }).optional(),
  }).required(),

  receiver: Joi.object({
    name: Joi.string().trim().required(),
    phone: Joi.string().trim().required(),

    email: Joi.string().email({ minDomainSegments: 2 }).optional(),
  }).required(),

  termsOfService: Joi.boolean().valid(true).required(),
}).required();

/**
 * Joi Validation Schema to validate update shipment payload using the `validate` validation middleware
 */
export const UpdateShipmentValidationSchema = Joi.object<NewShipmentPayload>({
  payment: Joi.object({
    payer: Joi.string().valid("sender", "receiver").default("sender"),
    method: Joi.string()
      .valid(...allowedPaymentMethods)
      .default("bank transfer"),
  }).required(),

  description: Joi.string().trim().min(10).required(),

  package_category: Joi.string()
    .valid(...package_category)
    .required(),

  other_category: Joi.when("package_category", {
    is: "others",
    then: Joi.string().trim().required(),
    otherwise: Joi.string().trim().optional(),
  }),

  dropoff_location: Joi.object({
    location: Joi.object({
      coordinates: Joi.array<number>().required(),
    }).required(),
    country: Joi.string()
      .valid(...supported_countries)
      .required(),
    state: Joi.string()
      .valid(...ng_states)
      .required(),
    label: Joi.string().trim(),
    latitude: Joi.number().required(),
    longitude: Joi.number().required(),
  }).required(),

  cost_factor: Joi.object({
    distance: Joi.object({
      unit: Joi.string()
        .valid(...supportedDistanceUnits)
        .default("km")
        .required(),

      value: Joi.number().default(5).required(),
    }).required(),

    duration: Joi.object({
      hour: Joi.number().default(0),
      minute: Joi.number().default(45).required(),
      second: Joi.number().default(0),
    }),
  }).required(),

  pickup_location: Joi.object({
    location: Joi.object({
      coordinates: Joi.array<number>().required(),
    }).required(),
    country: Joi.string()
      .valid(...supported_countries)
      .required(),
    state: Joi.string()
      .valid(...ng_states)
      .required(),
    label: Joi.string().trim(),
    latitude: Joi.number().required(),
    longitude: Joi.number().required(),
  }).required(),

  sender: Joi.object({
    name: Joi.string().trim().required(),
    phone: Joi.string().trim().required(),

    email: Joi.string().email({ minDomainSegments: 2 }).optional(),
  }).required(),

  receiver: Joi.object({
    name: Joi.string().trim().required(),
    phone: Joi.string().trim().required(),

    email: Joi.string().email({ minDomainSegments: 2 }).optional(),
  }).required(),

  termsOfService: Joi.boolean().valid(true).required(),
}).required();

/**
 * Joi Validation Schema to validate a new shipment event using the `validate` validation middleware
 */
export const EventValidationSchema = Joi.object<ShipmentEventPayload>({
  description: Joi.string().trim().min(10).required(),

  timestamp: Joi.date().required(),

  current_location: Joi.string().trim(),
})
  .unknown(false)
  .required();
