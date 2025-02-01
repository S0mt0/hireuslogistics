"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Transaction = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const library_1 = require("../library");
const TransactionSchema = new mongoose_1.default.Schema({
    transaction_id: {
        type: String,
        unique: true,
        default: () => (0, library_1.generateId)(6),
    },
    ref: {
        type: String,
        required: true,
        unique: true,
    },
    shipment_tracking: {
        type: String,
        unique: true,
    },
    amount: {
        type: String,
        required: true,
    },
    customer_id: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        required: true,
    },
    subscription_id: {
        type: String,
        required: function () {
            return this.type === "vendor-subscription";
        },
    },
    subscription_plan: {
        type: String,
        required: function () {
            return this.type === "vendor-subscription";
        },
    },
    type: {
        type: String,
        enum: ["rider-payment", "vendor-subscription", "user-checkout"],
        required: true,
    },
    status: {
        type: Boolean,
        default: false,
    },
}, {
    timestamps: {
        createdAt: "initiatedAt",
        updatedAt: "completedAt",
    },
    toJSON: (0, library_1.transformSchema)(["_id"]),
    toObject: (0, library_1.transformSchema)(["_id"]),
});
exports.Transaction = mongoose_1.default.model("Transaction", TransactionSchema);
//# sourceMappingURL=transactions.js.map