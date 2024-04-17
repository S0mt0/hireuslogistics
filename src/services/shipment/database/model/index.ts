import mongoose from "mongoose";
import { isEmail } from "validator";

import { IShipment, IShipmentModel } from "../interface";
import {
  allowedPaymentMethods,
  allowedShipmentStati,
  package_category,
  transformSchema,
} from "../../../../library";

const shipmentSchema = new mongoose.Schema<IShipment, IShipmentModel>(
  {
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    success: {
      type: Boolean,
      default: false,
    },

    status: {
      type: String,
      enum: {
        values: allowedShipmentStati,
      },
      default: "pending",
    },

    payment: {
      payer: {
        type: String,
        enum: { values: ["sender", "receiver"] },
        default: "sender",
      },

      method: {
        type: String,
        enum: {
          values: allowedPaymentMethods,
          message: "{VALUE} is not a supported payment method",
        },
        default: "bank transfer",
      },
    },

    sender: {
      name: {
        type: String,
        trim: true,
        required: [true, "Name of sender is required"],
      },

      phone: {
        type: String,
        trim: true,
        required: [true, "A reachable phone of sender is required"],
      },

      sender_address: {
        type: String,
        trim: true,
        required: [true, "Address of sender is required"],
      },

      email: {
        type: String,
        trim: true,
        validate: [isEmail, "Provide a valid email address"],
      },

      landmark: {
        type: String,
        trim: true,
      },
    },

    receiver: {
      name: {
        type: String,
        trim: true,
        required: [true, "Name of sender is required"],
      },

      phone: {
        type: String,
        trim: true,
        required: [true, "A reachable phone of sender is required"],
      },

      receiver_address: {
        type: String,
        trim: true,
        required: [true, "Address of receiver is required"],
      },

      email: {
        type: String,
        trim: true,
        validate: [isEmail, "Provide a valid email address"],
      },

      landmark: {
        type: String,
        trim: true,
      },
    },

    description: {
      type: String,
      trim: true,
      required: [true, "A brief description of the package is required"],
    },

    tracking_number: {
      type: String,
      trim: true,
      unique: true,
      min: 10,
      max: 10,
    },

    package_category: {
      type: String,
      enum: {
        values: package_category,
        message: "Select a supported category for your package",
      },
    },

    other_category: {
      type: String,
      trim: true,
    },

    events: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Shipment-event",
        autopopulate: true,
      },
    ],

    termsOfService: {
      type: Boolean,
      default: false,
    },
  },

  {
    timestamps: true,
    toObject: transformSchema(),
    toJSON: transformSchema(),
  }
);

// plugin
shipmentSchema.plugin(require("mongoose-autopopulate"));

// Indexing the doc for quick fetch
shipmentSchema.index({ tracking_number: 1 });
shipmentSchema.index({ createdBy: 1 });

// Schema statics
shipmentSchema.statics.findByCreator = async function (createdBy) {
  return await this.findOne({ createdBy });
};

export const Shipment = mongoose.model<IShipment, IShipmentModel>(
  "Shipment",
  shipmentSchema
);
