"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Subscription = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const countries_list_1 = require("countries-list");
const library_1 = require("../library");
const SubscriptionSchema = new mongoose_1.default.Schema({
    name: {
        type: String,
        required: [true, "Specify name of the Subscription"],
        lowercase: true,
        default: "vendor plan",
    },
    description: {
        type: String,
        required: [true, "Write a small description of this subscription plan"],
    },
    plan_data: {
        monthly: {
            price: {
                type: String,
                required: [true, "How much does this subscription plan cost?"],
            },
            currency: {
                type: String,
                default: (0, countries_list_1.getCountryData)("NG").currency[0],
            },
            discount: { type: String, default: "20" },
        },
        annual: {
            price: {
                type: String,
                required: [true, "How much does this subscription plan cost?"],
            },
            currency: {
                type: String,
                default: (0, countries_list_1.getCountryData)("NG").currency[0],
            },
            discount: { type: String, default: "25" },
        },
    },
    plans: {
        type: [String],
        default: ["monthly", "annual"],
    },
    subscriptionId: { type: String, default: (0, library_1.generateId)(6), required: true },
    active: { type: Boolean, default: true },
    features: {
        type: [String],
        required: true,
        default: [],
        validate: {
            validator: function (value) {
                return value.length > 0;
            },
            message: "At least one feature is required.",
        },
    },
    discount: {
        type: String,
        default: "20",
    },
}, {
    toJSON: (0, library_1.transformSchema)(["_id"]),
    toObject: (0, library_1.transformSchema)(["_id"]),
});
exports.Subscription = mongoose_1.default.model("Subscription", SubscriptionSchema);
//# sourceMappingURL=subscription.js.map