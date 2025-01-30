"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentCallbackSchema = exports.InitiateSubscriptionSchema = void 0;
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
//# sourceMappingURL=validation-schema.js.map