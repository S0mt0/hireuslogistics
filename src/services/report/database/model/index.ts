import mongoose from "mongoose";

import { IReport, IReportModel } from "../../../report/database/interface";
import { transformSchema } from "../../../../library";

const reportSchema = new mongoose.Schema<IReport, IReportModel>(
  {
    message: {
      type: String,
      trim: true,
      required: [true, "A report message is required"],
    },

    marked_as_read: {
      type: Boolean,
      default: false,
    },

    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    reportee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Rider",
    },
  },

  {
    timestamps: true,
    toObject: transformSchema(),
    toJSON: transformSchema(),
  }
);

export const Report = mongoose.model<IReport, IReportModel>(
  "Report",
  reportSchema
);

// Schema statics
reportSchema.statics.findByReporter = async function (reportedBy) {
  return await this.findOne({ reportedBy });
};

reportSchema.statics.findByReportee = async function (reportee) {
  return await this.findOne({ reportee });
};
