import mongoose from "mongoose";

import { IEvent, IEventModel } from "../interface";
import { transformSchema } from "../../../../library";

const eventSchema = new mongoose.Schema<IEvent, IEventModel>(
  {
    timestamp: {
      type: Date,
      required: [true, "Specify a timestamp for the current status of event"],
    },

    event_id: {
      type: String,
      unique: true,
      required: true,
    },

    description: {
      type: String,
      trim: true,
      required: [true, "Describe the current status of event"],
    },

    current_location: {
      type: String,
      required: [
        true,
        "You have to specify the location of event as of time of update",
      ],
    },

    eventOf: {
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

// Indexing the doc for quick fetch
eventSchema.index({ createdBy: 1 });
eventSchema.index({ status: 1 });

// Schema statics
eventSchema.statics.findByCreator = async function (createdBy) {
  return await this.findOne({ createdBy });
};

export const Event = mongoose.model<IEvent, IEventModel>("Event", eventSchema);
