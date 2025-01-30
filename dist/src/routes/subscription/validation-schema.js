"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateSubscriptionSchema = exports.NewSubscriptionSchema = exports.PaymentCallbackSchema = exports.InitiateSubscriptionSchema = void 0;
const joi_1 = __importDefault(require("joi"));
exports.InitiateSubscriptionSchema = joi_1.default.object({
    subscription_plan: joi_1.default.string()
        .valid("monthly", "annual")
        .default("monthly")
        .required(),
    subscription_id: joi_1.default.string().required(),
    redirect_url: joi_1.default.string().required(),
});
exports.PaymentCallbackSchema = joi_1.default.object({
    status: joi_1.default.string().required(),
    tx_ref: joi_1.default.string().required(),
    transaction_id: joi_1.default.string().required(),
});
exports.NewSubscriptionSchema = joi_1.default.object({
    name: joi_1.default.string().required(),
    plans: joi_1.default.array()
        .items(joi_1.default.string().required().lowercase().valid("monthly", "annual"))
        .required(),
    description: joi_1.default.string().required(),
    plan_data: joi_1.default.object({
        monthly: joi_1.default.object({
            price: joi_1.default.string().required(),
            currency: joi_1.default.string().required(),
            discount: joi_1.default.string().default("20").required(),
        }),
        annual: joi_1.default.object({
            price: joi_1.default.string().required(),
            currency: joi_1.default.string().required(),
            discount: joi_1.default.string().default("25").required(),
        }),
    }),
    discount: joi_1.default.string().default("20").required(),
    features: joi_1.default.array().items(joi_1.default.string().lowercase().required()).required(),
});
exports.UpdateSubscriptionSchema = joi_1.default.object({
    name: joi_1.default.string(),
    description: joi_1.default.string(),
    plan_data: joi_1.default.object({
        monthly: joi_1.default.object({
            price: joi_1.default.string(),
            currency: joi_1.default.string(),
        }),
        annual: joi_1.default.object({
            price: joi_1.default.string(),
            currency: joi_1.default.string(),
        }),
    }),
    discount: joi_1.default.string(),
    features: joi_1.default.array().items(joi_1.default.string().lowercase()),
});
//# sourceMappingURL=validation-schema.js.map