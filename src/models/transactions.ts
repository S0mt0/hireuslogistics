import mongoose from "mongoose";

import { ITransaction } from "../types/models/transactions";
import { generateId, transformSchema } from "../library";

const TransactionSchema = new mongoose.Schema<ITransaction>(
  {
    transaction_id: {
      type: String,
      unique: true,
      default: () => generateId(6),
    },

    ref: {
      type: String,
      required: true,
      unique: true,
    },

    shipment_tracking: {
      type: String,
      // unique: true,
      // sparse: true,
    },

    amount: {
      type: String,
      required: true,
    },

    customer_id: {
      type: mongoose.Schema.Types.ObjectId,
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
  },
  {
    timestamps: {
      createdAt: "initiatedAt",
      updatedAt: "completedAt",
    },
    toJSON: transformSchema(["_id"]),
    toObject: transformSchema(["_id"]),
  }
);

export const Transaction = mongoose.model<ITransaction>(
  "Transaction",
  TransactionSchema
);
