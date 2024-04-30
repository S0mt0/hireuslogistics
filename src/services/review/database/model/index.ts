import mongoose from "mongoose";
import { isEmail } from "validator";

import { IReview, IReviewModel } from "../../../review/database/interface";
import { transformSchema } from "../../../../library";

const reviewSchema = new mongoose.Schema<IReview, IReviewModel>(
  {
    rating: {
      type: Number,
      required: [true, "Leave a rating between 0 and 5"],
      max: [5, "Rating must not exceed 5"],
      min: [0, "Rating must not be less than 0"],
    },

    description: {
      type: String,
      trim: true,
      required: [true, "A review message is required"],
    },

    reviewedBy: {
      display_name: { type: String, trim: true, required: true },
      email: {
        type: String,
        validate: [isEmail, "Please provide a valid email address"],
      },
    },

    belongsTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Rider",
    },
  },

  {
    timestamps: true,
    toObject: transformSchema(["belongsTo"]),
    toJSON: transformSchema(["belongsTo"]),
  }
);

// Schema statics
reviewSchema.statics.findAllByRating = async function (rating) {
  return await this.find({ rating });
};

export const Review = mongoose.model<IReview, IReviewModel>(
  "Review",
  reviewSchema
);
