import mongoose from "mongoose";

import { IEvent, IEventModel } from "../interface";
import { transformSchema } from "../../../../library";

const eventSchema = new mongoose.Schema<IEvent, IEventModel>(
  {
    timestamp: {
      type: Date,
      required: [true, "Specify a timestamp for the current status of event"],
    },

    description: {
      type: String,
      trim: true,
      required: [true, "Describe the current status of event"],
    },

    current_location: {
      type: String,
    },

    belongsTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Shipment",
    },
  },

  {
    timestamps: true,
    toObject: transformSchema(),
    toJSON: transformSchema(),
  }
);

export const Event = mongoose.model<IEvent, IEventModel>(
  "Shipment-Event",
  eventSchema
);
