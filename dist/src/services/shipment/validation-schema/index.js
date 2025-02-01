"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentCallbackSchema = exports.InitiateShipmentSchema = exports.CancellationReasonSchema = exports.ReviewShipmentSchema = exports.UpdateShipmentDataSchema = exports.NewShipmentDataSchema = void 0;
const joi_1 = __importDefault(require("joi"));
const library_1 = require("../../../library");
/** Joi Validation Schema for a new shipment request */
exports.NewShipmentDataSchema = joi_1.default.object({
    payment: joi_1.default.object({
        payer: joi_1.default.string().valid("sender", "receiver").default("receiver"),
        method: joi_1.default.string()
            .valid(...library_1.allowedPaymentMethods)
            .default("cash"),
    }),
    description: joi_1.default.string().trim().min(5).required(),
    package_category: joi_1.default.string().required(),
    other_category: joi_1.default.when("package_category", {
        is: "others",
        then: joi_1.default.string().trim().required(),
        otherwise: joi_1.default.string().trim().optional(),
    }),
    dropoff_location: joi_1.default.object({
        country: joi_1.default.string().default("Nigeria"),
        state: joi_1.default.string().required(),
        address_text: joi_1.default.string().trim(),
        latitude: joi_1.default.number().required(),
        longitude: joi_1.default.number().required(),
    }).required(),
    pickup_location: joi_1.default.object({
        country: joi_1.default.string().default("Nigeria"),
        state: joi_1.default.string().required(),
        address_text: joi_1.default.string().trim(),
        latitude: joi_1.default.number().required(),
        longitude: joi_1.default.number().required(),
    }).required(),
    sender: joi_1.default.object({
        name: joi_1.default.string().trim().required(),
        phone: joi_1.default.string().trim().required(),
        email: joi_1.default.string().email({ minDomainSegments: 2 }).optional(),
    }).required(),
    receiver: joi_1.default.object({
        name: joi_1.default.string().trim().required(),
        phone: joi_1.default.string().trim().required(),
        email: joi_1.default.string().email({ minDomainSegments: 2 }).optional(),
    }).required(),
    terms_of_service: joi_1.default.boolean().valid(true).required(),
    deliveryType: joi_1.default.string().trim(),
}).required();
/** Joi Validation Schema for updating a shipment*/
exports.UpdateShipmentDataSchema = joi_1.default.object({
    payment: joi_1.default.object({
        payer: joi_1.default.string().valid("sender", "receiver"),
        method: joi_1.default.string(),
    }),
    description: joi_1.default.string().trim().min(10),
    package_category: joi_1.default.string(),
    other_category: joi_1.default.when("package_category", {
        is: "others",
        then: joi_1.default.string().trim().required(),
        otherwise: joi_1.default.string().trim().optional(),
    }),
    dropoff_location: joi_1.default.object({
        location: joi_1.default.object({
            type: joi_1.default.string().default("Point"),
            coordinates: joi_1.default.array().required(),
        }),
        country: joi_1.default.string().default("Nigeria"),
        state: joi_1.default.string(),
        address_text: joi_1.default.string().trim(),
        latitude: joi_1.default.number(),
        longitude: joi_1.default.number(),
    }),
    pickup_location: joi_1.default.object({
        location: joi_1.default.object({
            type: joi_1.default.string().default("Point"),
            coordinates: joi_1.default.array().required(),
        }),
        country: joi_1.default.string().default("Nigeria"),
        state: joi_1.default.string(),
        address_text: joi_1.default.string().trim(),
        latitude: joi_1.default.number(),
        longitude: joi_1.default.number(),
    }),
    sender: joi_1.default.object({
        name: joi_1.default.string().trim(),
        phone: joi_1.default.string().trim(),
        email: joi_1.default.string().email({ minDomainSegments: 2 }),
    }),
    receiver: joi_1.default.object({
        name: joi_1.default.string().trim(),
        phone: joi_1.default.string().trim(),
        email: joi_1.default.string().email({ minDomainSegments: 2 }),
    }),
    status: joi_1.default.string().valid(...library_1.allowedShipmentStati),
    deliveryType: joi_1.default.string().trim().required(),
})
    .unknown(true)
    .required();
/** Joi Validation Schema for review data */
exports.ReviewShipmentSchema = joi_1.default.object({
    rating: joi_1.default.number().min(0).max(5).required(),
    description: joi_1.default.string().required(),
}).required();
/** Joi Validation Schema for shipment cancellation reasons data */
exports.CancellationReasonSchema = joi_1.default.object({
    reason: joi_1.default.string().required(),
    other_reasons: joi_1.default.when("reason", {
        is: "others",
        then: joi_1.default.string().trim().required(),
        otherwise: joi_1.default.string().trim().optional(),
    }).required(),
}).required();
exports.InitiateShipmentSchema = joi_1.default.object({
    amount: joi_1.default.string().required(),
    shipmentId: joi_1.default.string().required(),
    tracking_number: joi_1.default.string().required(),
    redirect_url: joi_1.default.string().required(),
});
exports.PaymentCallbackSchema = joi_1.default.object({
    status: joi_1.default.string().required(),
    tx_ref: joi_1.default.string().required(),
    transaction_id: joi_1.default.string().required(),
});
//# sourceMappingURL=index.js.map