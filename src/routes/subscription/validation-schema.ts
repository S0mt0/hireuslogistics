import Joi from "joi";

export const InitiateSubscriptionSchema = Joi.object({
  subscription_plan: Joi.string()
    .valid("monthly", "annual")
    .default("monthly")
    .required(),
  subscription_id: Joi.string().required(),
  redirect_url: Joi.string().required(),
});

export const PaymentCallbackSchema = Joi.object({
  status: Joi.string().required(),
  tx_ref: Joi.string().required(),
  transaction_id: Joi.string().required(),
});

export const NewSubscriptionSchema = Joi.object({
  name: Joi.string().required(),
  plans: Joi.array()
    .items(Joi.string().required().lowercase().valid("monthly", "annual"))
    .required(),
  description: Joi.string().required(),
  plan_data: Joi.object({
    monthly: Joi.object({
      price: Joi.string().required(),
      currency: Joi.string().required(),
      discount: Joi.string().default("20").required(),
    }),
    annual: Joi.object({
      price: Joi.string().required(),
      currency: Joi.string().required(),
      discount: Joi.string().default("25").required(),
    }),
  }),
  discount: Joi.string().default("20").required(),
  features: Joi.array().items(Joi.string().lowercase().required()).required(),
});

export const UpdateSubscriptionSchema = Joi.object({
  name: Joi.string(),
  description: Joi.string(),
  plan_data: Joi.object({
    monthly: Joi.object({
      price: Joi.string(),
      currency: Joi.string(),
    }),
    annual: Joi.object({
      price: Joi.string(),
      currency: Joi.string(),
    }),
  }),
  discount: Joi.string(),
  features: Joi.array().items(Joi.string().lowercase()),
});
