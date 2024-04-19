import mongoose from "mongoose";

import { ICancellationReason, ICancellationReasonModel } from "../interface";
import { cancellationReasons, transformSchema } from "../../../../library";

const cancellationReasonSchema = new mongoose.Schema<
  ICancellationReason,
  ICancellationReasonModel
>(
  {
    reason: {
      type: String,
      enum: cancellationReasons,
      required: true,
    },

    other_reasons: {
      type: String,
    },

    shipment: {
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

// Schema statics
cancellationReasonSchema.statics.findByReason = async function (reason) {
  return await this.findOne({ reason });
};

export const CancellationReason = mongoose.model<
  ICancellationReason,
  ICancellationReasonModel
>("Shipment-Cancellation-Reason", cancellationReasonSchema);
