import mongoose from "mongoose";
import { getCountryData } from "countries-list";

import { ISubscription } from "../types/models/subscription";
import { generateId, transformSchema } from "../library";

const SubscriptionSchema = new mongoose.Schema<ISubscription>(
  {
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
          default: getCountryData("NG").currency[0],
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
          default: getCountryData("NG").currency[0],
        },
        discount: { type: String, default: "25" },
      },
    },

    plans: {
      type: [String],
      default: ["monthly", "annual"],
    },

    subscriptionId: { type: String, default: generateId(6), required: true },

    active: { type: Boolean, default: true },

    features: {
      type: [String],
      required: true,
      default: [],
      validate: {
        validator: function (value: string[]) {
          return value.length > 0;
        },
        message: "At least one feature is required.",
      },
    },

    discount: {
      type: String,
      default: "20",
    },
  },
  {
    toJSON: transformSchema(["_id"]),
    toObject: transformSchema(["_id"]),
  }
);

export const Subscription = mongoose.model<ISubscription>(
  "Subscription",
  SubscriptionSchema
);
