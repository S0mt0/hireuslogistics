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
