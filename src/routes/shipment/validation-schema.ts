import Joi from "joi";

export const CoordinatesSchema = Joi.object({
  dropoff_location: Joi.object({
    latitude: Joi.number().required(),
    longitude: Joi.number().required(),
  }).required(),

  pickup_location: Joi.object({
    latitude: Joi.number().required(),
    longitude: Joi.number().required(),
  }).required(),

  deliveryType: Joi.string().valid('standard', 'express').default('standard')
}).required();
