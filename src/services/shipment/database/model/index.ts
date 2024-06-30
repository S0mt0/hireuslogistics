import mongoose from "mongoose";
import { isDate, isEmail } from "validator";
import { getCountryData } from "countries-list";

import { IShipment, IShipmentModel } from "..";
import {
  allowedPaymentMethods,
  allowedShipmentStati,
  isModelRegistered,
  transformSchema,
} from "../../../../library";

const shipmentSchema = new mongoose.Schema<IShipment, IShipmentModel>(
  {
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    estimatedDeliveryDuration: String,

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

    currency: {
      type: String,
      default: getCountryData("NG").currency[0],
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
    },

    shipment_cost: Number,

    acceptedAt: {
      type: Date,
      validate: [isDate, "Invalid Date"],
    },

    estimatedDeliveryTime: {
      type: Date,
      validate: [isDate, "Invalid Date"],
    },

    travelTimeMetadata: {
      riderToPickup: {
        text: String,
        value: Number,
      },

      pickupToDropoff: {
        text: String,
        value: Number,
      },

      totalDuration: {
        text: String,
        value: Number,
      },
    },

    deliveredAt: {
      type: Date,
      validate: [isDate, "Invalid Date"],
    },

    cancelledAt: {
      type: Date,
      validate: [isDate, "Invalid Date"],
    },

    rider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Rider",
      // autopopulate: function () {
      //   if (isModelRegistered("Rider")) {
      //     return {
      //       select:
      //         "first_name last_name email phone avatarUrl bike_brand plate_number address.longitude address.latitude",
      //     };
      //   } else {
      //     return false;
      //   }
      // },
    },

    dropoff_location: {
      location: {
        type: { type: String, default: "Point" },
        coordinates: {
          type: [Number],
          default: function () {
            return [
              this.dropoff_location.longitude,
              this.dropoff_location.latitude,
            ] as number[];
          },
        },
      },

      longitude: {
        type: Number,
        required: [true, "Longitude is required"],
      },

      latitude: {
        type: Number,
        required: [true, "Latitude is required"],
      },

      address_text: {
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
        coordinates: {
          type: [Number],
          default: function () {
            return [
              this.pickup_location.longitude,
              this.pickup_location.latitude,
            ] as number[];
          },
        },
      },

      longitude: {
        type: Number,
        required: [true, "Longitude is required"],
      },

      latitude: {
        type: Number,
        required: [true, "Latitude is required"],
      },

      address_text: {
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

    package_category: String,

    other_category: {
      type: String,
      trim: true,
    },

    terms_of_service: {
      type: Boolean,
      default: false,
    },

    isCommissionPaid: {
      type: Boolean,
      default: false,
    },

    commission: {
      type: Number,
      default: 0,
    },
  },

  {
    timestamps: true,
    toObject: transformSchema([
      "terms_of_service",
      "createdBy",
      "isCommissionPaid",
      "commission",
      "dropoff_location.location",
      "pickup_location.location",
    ]),
    toJSON: transformSchema([
      "terms_of_service",
      "createdBy",
      "isCommissionPaid",
      "commission",
      "dropoff_location.location",
      "pickup_location.location",
    ]),
  }
);

// Plugins
shipmentSchema.plugin(require("mongoose-autopopulate"));

// Middlewares
shipmentSchema.pre("save", function () {
  if (
    this.isModified(["pickup_location.longitude", "pickup_location.latitude"])
  ) {
    this.pickup_location.location.coordinates = [
      this.pickup_location.longitude,
      this.pickup_location.latitude,
    ];
  }

  if (
    this.isModified(["dropoff_location.longitude", "dropoff_location.latitude"])
  ) {
    this.dropoff_location.location.coordinates = [
      this.dropoff_location.longitude,
      this.dropoff_location.latitude,
    ];
  }
});

// Indexing the doc for quick fetch
shipmentSchema.index({ "pickup_location.location": "2dsphere", status: 1 });
shipmentSchema.index({ tracking_number: 1 });
shipmentSchema.index({ createdBy: 1 });

// Schema statics
shipmentSchema.statics.findByCreator = async function (createdBy) {
  return await this.find({ createdBy });
};

export const Shipment = mongoose.model<IShipment, IShipmentModel>(
  "Shipment",
  shipmentSchema
);
