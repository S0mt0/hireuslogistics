import mongoose from "mongoose";

import { IReview, IReviewModel } from "..";
import { isModelRegistered, transformSchema } from "../../../../library";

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
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      autopopulate: {
        select: "first_name last_name email phone avatarUrl -_id",
      },
    },

    shipmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Shipment",
    },
  },

  {
    timestamps: true,
    toObject: transformSchema(["shipmentId"]),
    toJSON: transformSchema(["shipmentId"]),
  }
);

// plugin
reviewSchema.plugin(require("mongoose-autopopulate"));

// Apply autopopulate plugin only if "user" model is registered
// if (isModelRegistered("User")) {
//   reviewSchema.plugin(require("mongoose-autopopulate"));
// }

// Schema statics
reviewSchema.statics.findAllByRating = async function (rating) {
  return await this.find({ rating });
};

export const Review = mongoose.model<IReview, IReviewModel>(
  "Review",
  reviewSchema
);
