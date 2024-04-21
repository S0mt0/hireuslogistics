import mongoose from "mongoose";
import { isEmail } from "validator";

import { IShipment, IShipmentModel } from "../interface";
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

    cost_factor: {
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

      price: {
        currency: {
          type: String,
          enum: supportedCurrencies,
          default: "NGN",
        },

        value: Number,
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

    price: {
      currency: {
        type: String,
        enum: supportedCurrencies,
        default: "NGN",
      },
      value: Number,
    },

    active: {
      type: Boolean,
      default: false,
    },

    rider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Rider",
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
        enum: {
          values: supported_countries,
          message: "Unsupported",
        },
      },

      state: {
        type: String,
        required: [true, "State of residence is required"],
        trim: true,
        enum: {
          values: ng_states,
          message: "Select a state in Nigeria",
        },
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
        enum: {
          values: supported_countries,
          message: "Unsupported",
        },
      },

      state: {
        type: String,
        required: [true, "State of residence is required"],
        trim: true,
        enum: {
          values: ng_states,
          message: "Select a state in Nigeria",
        },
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

    events: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Shipment-Event",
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

// middlewares
shipmentSchema.post("findOneAndDelete", async function (doc) {
  // cascade-delete all documents associated with a shipment
  await mongoose.model("Shipment-Event").deleteMany({ createdBy: doc._id });
});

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
