import mongoose from "mongoose";
import { isEmail } from "validator";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import {
  IVendor,
  IVendorModel,
  Virtuals,
} from "../../../vendor/database/interface";
import {
  business_category,
  getRandomNumbers,
  identityTypes,
  transformSchema,
} from "../../../../library";
import { envs } from "../../../../config";

const vendorSchema = new mongoose.Schema<IVendor, IVendorModel, Virtuals>(
  {
    first_name: {
      type: String,
      required: [true, "First name is required"],
    },

    last_name: {
      type: String,
      required: [true, "Last name is required"],
    },

    email: {
      type: String,
      required: [true, "Email address is required"],
      trim: true,
      unique: true,
      validate: {
        validator: function (email: string) {
          return isEmail(email);
        },

        message: (props) => `${props.value} is not a valid email!`,
      },
    },

    phone: [String],

    avatar: {
      type: String,
      trim: true,
    },

    verified_email: {
      type: Boolean,
      default: false,
    },

    password: {
      type: String,
      required: [true, "Password is required!"],
    },

    stateOfResidence: {
      type: String,
      required: [true, "State of residence is required!"],
    },

    business_name: {
      type: String,
      required: [true, "Name of business is required!"],
    },

    business_category: {
      type: String,
      enum: {
        values: business_category,
        message: "`{VALUE}` is not supported",
      },
      required: [true, "Name of business is required!"],
    },

    other_category: String,

    referrer: String,

    account_type: {
      type: String,
      default: "vendor",
    },

    roles: {
      type: [String],
      default: ["user"],
    },

    gender: String,

    terms_of_service: {
      type: Boolean,
      default: false,
    },

    addresses: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Address",
        autopopulate: true,
      },
    ],

    products: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        autopopulate: true,
      },
    ],

    bio: { type: String, trim: true, minlength: 10, maxlength: 400 },
  },

  {
    timestamps: true,
    toObject: transformSchema(["verified_email", "password"]),
    toJSON: transformSchema(["verified_email", "password"]),
  }
);

// plugin
vendorSchema.plugin(require("mongoose-autopopulate"));

// Indexing the doc for quick fetch
vendorSchema.index({ vendor_name: 1 }, { unique: true });

// virtuals
vendorSchema.virtual("fullName").get(function () {
  return `${this.first_name} ${this.last_name}`;
});

// Schema pre-save middlewares
vendorSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  this.password = await bcrypt.hash(this.password, 10);
});

// cascade-delete all documents associated with vendor when a vendor user deletes their account
vendorSchema.post("findOneAndDelete", async function (doc) {
  await mongoose.model("Address").deleteMany({ belongsTo: doc._id });
});

// Schema statics
vendorSchema.statics.findByEmail = async function (email) {
  return await this.findOne({ email });
};

vendorSchema.statics.findByAllByReferrer = async function (referrer) {
  return await this.find({ referrer });
};

// Schema methods
vendorSchema.methods.verifyPassword = async function (password: string) {
  return await bcrypt.compare(password, this.password);
};

vendorSchema.methods.createAccessToken = function (
  expiresAt?: number | string
) {
  return jwt.sign(
    { userId: this._id, roles: this.roles, account_type: this.account_type },
    envs.jwtSecret,
    {
      expiresIn: expiresAt || envs.jwtExpiration,
    }
  );
};

vendorSchema.methods.createResetPasswordToken = function (
  length?: number,
  exp?: number
) {
  const { code, expiresAt } = getRandomNumbers(length, exp);

  const data = {
    code,
    expiresAt,
    email: this.contact.email,
    account_type: this.account_type,
  };

  const token = jwt.sign(data, envs.jwtSecret, {
    expiresIn: expiresAt.toString() || envs.jwtExpiration,
  });

  return { ...data, token };
};

vendorSchema.methods.createEmailVerificationToken = function (length?: number) {
  const { code } = getRandomNumbers(length);

  const data = {
    code,
    email: this.contact.email,
    account_type: this.account_type,
  };

  const username = `${this.first_name} ${this.last_name}`;

  const token = jwt.sign(data, envs.jwtSecret, {
    expiresIn: "365 days",
  });

  return { ...data, token, username };
};

export const VendorAccount = mongoose.model<IVendor, IVendorModel>(
  "Vendor",
  vendorSchema
);
