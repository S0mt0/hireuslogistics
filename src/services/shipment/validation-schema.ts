import Joi from "joi";

import {
  allowedPaymentMethods,
  allowedShipmentStati,
  ng_states,
  package_category,
  supportedCurrencies,
  supportedDistanceUnits,
  supported_countries,
} from "../../library";
import { ShipmentEventPayload } from "../../types";

/** Joi Validation Schema for a new shipment request */
export const NewShipmentDataSchema = Joi.object({
  payment: Joi.object({
    payer: Joi.string().valid("sender", "receiver").default("receiver"),
    method: Joi.string()
      .valid(...allowedPaymentMethods)
      .default("cash"),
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

  dropoff_location: Joi.object({
    location: Joi.object({
      type: Joi.string().default("Point"),
      coordinates: Joi.array<number>().required(),
    }).required(),

    country: Joi.string()
      .valid(...supported_countries)
      .default("Nigeria"),

    state: Joi.string()
      .valid(...ng_states)
      .required(),

    label: Joi.string().trim(),

    latitude: Joi.number().required(),

    longitude: Joi.number().required(),
  }).required(),

  pickup_location: Joi.object({
    location: Joi.object({
      type: Joi.string().default("Point"),
      coordinates: Joi.array<number>().required(),
    }).required(),

    country: Joi.string()
      .valid(...supported_countries)
      .default("Nigeria"),

    state: Joi.string()
      .valid(...ng_states)
      .required(),

    label: Joi.string().trim(),

    latitude: Joi.number().required(),

    longitude: Joi.number().required(),
  }).required(),

  metadata: Joi.object({
    distance: Joi.object({
      unit: Joi.string()
        .valid(...supportedDistanceUnits)
        .default("km"),

      value: Joi.number().required(),
    }).required(),

    duration: Joi.object({
      hour: Joi.number().required(),
      minute: Joi.number().required(),
      second: Joi.number().required(),
    }).required(),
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

  currency: Joi.string()
    .valid(...supportedCurrencies)
    .default("NGN"),

  termsOfService: Joi.boolean().valid(true).required(),
}).required();

/** Joi Validation Schema for updating a shipment*/
export const UpdateShipmentDataSchema = Joi.object({
  payment: Joi.object({
    payer: Joi.string().valid("sender", "receiver"),
    method: Joi.string().valid(...allowedPaymentMethods),
  }),

  description: Joi.string().trim().min(10),

  package_category: Joi.string().valid(...package_category),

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

    country: Joi.string()
      .valid(...supported_countries)
      .default("Nigeria"),

    state: Joi.string().valid(...ng_states),
    label: Joi.string().trim(),

    latitude: Joi.number(),

    longitude: Joi.number(),
  }),

  pickup_location: Joi.object({
    location: Joi.object({
      type: Joi.string().default("Point"),
      coordinates: Joi.array<number>().required(),
    }),

    country: Joi.string()
      .valid(...supported_countries)
      .default("Nigeria"),

    state: Joi.string().valid(...ng_states),
    label: Joi.string().trim(),

    latitude: Joi.number(),

    longitude: Joi.number(),
  }),

  metadata: Joi.object({
    distance: Joi.object({
      unit: Joi.string()
        .valid(...supportedDistanceUnits)
        .default("km"),

      value: Joi.number(),
    }),

    duration: Joi.object({
      hour: Joi.number(),
      minute: Joi.number(),
      second: Joi.number(),
    }),
  }),

  sender: Joi.object({
    name: Joi.string().trim(),

    phone: Joi.string().trim(),

    email: Joi.string().email({ minDomainSegments: 2 }),
  }),

  receiver: Joi.object({
    name: Joi.string().trim(),

    phone: Joi.string().trim(),

    email: Joi.string().email({ minDomainSegments: 2 }),
  }),

  currency: Joi.string()
    .valid(...supportedCurrencies)
    .default("NGN"),

  status: Joi.string().valid(...allowedShipmentStati),

  success: Joi.boolean(),

  termsOfService: Joi.boolean().valid(true),
}).required();

/**  Joi Validation Schema for a shipment's event */
export const EventDataSchema = Joi.object<ShipmentEventPayload>({
  description: Joi.string().trim().min(10).required(),

  timestamp: Joi.date().required(),

  current_location: Joi.string().trim(),
}).required();
