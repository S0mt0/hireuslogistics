import mongoose from "mongoose";

import { IProduct, IProductModel } from "..";

import { isModelRegistered, transformSchema } from "../../../../library";

const productSchema = new mongoose.Schema<IProduct, IProductModel>(
  {
    name: { type: String, required: [true, "Specify name of the product"] },

    units: {
      type: Number,
      required: [true, "Specify how many units of the product is available"],
    },

    price: {
      value: {
        type: Number,
        required: [true, "Specify a unit price of product"],
      },

      currency: {
        type: String,
        required: [true, "Specify a currency"],
      },
    },

    coverPhotoUrl: String,

    photos: [String],

    available: {
      type: Boolean,
      default: false,
    },

    description: {
      type: String,
      trim: true,
      required: [true, "Description of product is required"],
    },

    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      autopopulate: { select: "fullName email phone avatar" },
    },
  },

  {
    timestamps: true,
    toObject: transformSchema(["belongsTo"]),
    toJSON: transformSchema(["belongsTo"]),
  }
);

// Apply autopopulate plugin only if "user" model is registered
if (isModelRegistered("User")) {
  productSchema.plugin(require("mongoose-autopopulate"));
}

// Schema statics
productSchema.statics.findAllByVendor = async function (vendor) {
  return await this.find({ vendor });
};

export const Product = mongoose.model<IProduct, IProductModel>(
  "Product",
  productSchema
);
