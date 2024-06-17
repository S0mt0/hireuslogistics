import mongoose from "mongoose";

import { IReport, IReportModel } from "..";

import { transformSchema } from "../../../../library";

const reportSchema = new mongoose.Schema<IReport, IReportModel>(
  {
    message: {
      type: String,
      trim: true,
      required: [true, "A report message is required"],
    },

    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Rider",
      autopopulate: { select: "first_name last_name email phone avatarUrl" },
    },

    riderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Rider",
      autopopulate: { select: "first_name last_name email phone avatarUrl" },
    },
  },

  {
    timestamps: true,
    toObject: transformSchema(),
    toJSON: transformSchema(),
  }
);

reportSchema.plugin(require("mongoose-autopopulate"));

reportSchema.statics.findAllByRider = async function (rider) {
  return await this.find({ rider });
};

export const Report = mongoose.model<IReport, IReportModel>(
  "Report",
  reportSchema
);
