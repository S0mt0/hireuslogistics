import mongoose from "mongoose";

import { IReport, IReportModel } from "..";

import { isModelRegistered, transformSchema } from "../../../../library";
import { accountsList } from "../../../../config";

const reportSchema = new mongoose.Schema<IReport, IReportModel>(
  {
    message: {
      type: String,
      trim: true,
      required: [true, "A report message is required"],
    },

    reportedBy: {
      id: { type: String, required: true },
      account_type: {
        type: String,
        required: true,
        enum: accountsList,
      },
    },

    reportee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Rider",
      autopopulate: { select: "fullName email phone avatar" },
    },
  },

  {
    timestamps: true,
    toObject: transformSchema(),
    toJSON: transformSchema(),
  }
);

// Apply autopopulate plugin only if "Vendor" model is registered
if (isModelRegistered("Rider")) {
  reportSchema.plugin(require("mongoose-autopopulate"));
}

reportSchema.statics.findAllByReportee = async function (reportee) {
  return await this.find({ reportee });
};

export const Report = mongoose.model<IReport, IReportModel>(
  "Report",
  reportSchema
);
