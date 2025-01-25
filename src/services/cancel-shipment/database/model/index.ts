import mongoose from "mongoose";

import { ICancellationReason, ICancellationReasonModel } from "..";
import { cancellationReasons, transformSchema } from "../../../../library";

const cancellationReasonSchema = new mongoose.Schema<
  ICancellationReason,
  ICancellationReasonModel
>(
  {
    reason: {
      type: String,
      // enum: cancellationReasons,
      required: true,
    },

    other_reasons: {
      type: String,
    },

    shipmentId: {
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
  return await this.find({ reason });
};

export const CancellationReason = mongoose.model<
  ICancellationReason,
  ICancellationReasonModel
>("Cancellation-Reason", cancellationReasonSchema);
