import mongoose from "mongoose";

import { IAddress, IAddressModel } from "../interface";
import {
  ng_states,
  supported_countries,
  transformSchema,
} from "../../../../library";

const addressSchema = new mongoose.Schema<IAddress, IAddressModel>(
  {
    belongsTo: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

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

  {
    timestamps: true,
    toObject: transformSchema(),
    toJSON: transformSchema(),
  }
);

// Indexing the doc for quick fetch
addressSchema.index({ state: 1 });
addressSchema.index({ location: "2dsphere" });

export const Address = mongoose.model<IAddress, IAddressModel>(
  "Address",
  addressSchema
);
