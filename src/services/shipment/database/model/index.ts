import mongoose from "mongoose";
import { isEmail } from "validator";

import { IShipment, IShipmentModel } from "..";
import {
  allowedPaymentMethods,
  allowedShipmentStati,
  ng_states,
  package_category,
  supportedCurrencies,
  supportedDistanceUnits,
  supported_countries,
  transformSchema,
} from "../../../../library";

const shipmentSchema = new mongoose.Schema<IShipment, IShipmentModel>(
  {
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    metadata: {
      distance: {
        unit: {
          type: String,
          enum: supportedDistanceUnits,
          default: "km",
        },

        value: Number,
      },

      duration: {
        hour: Number,
        minute: { type: Number, required: true },
        second: Number,
      },
    },

    success: {
      type: Boolean,
      default: false,
    },

    reviewed: {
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
        required: [true, "A valid phone number is required"],
      },

      email: {
        type: String,
        trim: true,
        validate: [isEmail, "Provide a valid email address"],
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
        required: [true, "A valid phone number is required"],
      },

      email: {
        type: String,
        trim: true,
        validate: [isEmail, "Provide a valid email address"],
      },
    },

    description: {
      type: String,
      trim: true,
      required: [true, "A brief description of the package is required"],
    },

    tracking_number: {
      type: String,
      unique: true,
      minlength: 10,
      maxlength: 10,
    },

    currency: {
      type: String,
      enum: supportedCurrencies,
      default: "NGN",
    },

    price: Number,

    active: {
      type: Boolean,
      default: false,
    },

    rider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Rider",
      autopopulate: true,
    },

    dropoff_location: {
      location: {
        type: { type: String, default: "Point" },
        coordinates: { type: [Number], required: true },
      },

      longitude: {
        type: Number,
        required: [true, "Longitude is required"],
      },

      latitude: {
        type: Number,
        required: [true, "Latitude is required"],
      },

      label: {
        type: String,
        trim: true,
      },

      country: {
        type: String,
        trim: true,
        required: [true, "Country is required"],
      },

      state: {
        type: String,
        required: [true, "State of residence is required"],
        trim: true,
      },
    },

    pickup_location: {
      location: {
        type: { type: String, default: "Point" },
        coordinates: { type: [Number], required: true },
      },

      longitude: {
        type: Number,
        required: [true, "Longitude is required"],
      },

      latitude: {
        type: Number,
        required: [true, "Latitude is required"],
      },

      label: {
        type: String,
        trim: true,
      },

      country: {
        type: String,
        trim: true,
        required: [true, "Country is required"],
      },

      state: {
        type: String,
        required: [true, "State of residence is required"],
        trim: true,
      },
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

    terms_of_service: {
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

// Indexing the doc for quick fetch
shipmentSchema.index({ tracking_number: 1 });
shipmentSchema.index({ createdBy: 1 });

// Schema statics
shipmentSchema.statics.findByCreator = async function (owner) {
  return await this.find({ owner });
};

export const Shipment = mongoose.model<IShipment, IShipmentModel>(
  "Shipment",
  shipmentSchema
);
