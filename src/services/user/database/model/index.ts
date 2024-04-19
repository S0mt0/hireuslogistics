import mongoose from "mongoose";
import { isAlpha, isEmail } from "validator";
import ShortUniqueId from "short-unique-id";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { IUser, IUserMethods, IUserModel } from "../interface";
import {
  ng_states,
  transformSchema,
  business_category,
  getRandomNumbers,
} from "../../../../library";
import { envs } from "../../../../config";

const userSchema = new mongoose.Schema<IUser, IUserModel, IUserMethods>(
  {
    firstName: {
      type: String,
      required: [true, "User must have a first name!"],
      validate: [isAlpha, "First name must contain only letters!"],
      minlength: 3,
      maxlength: 40,
      trim: true,
    },

    lastName: {
      type: String,
      required: [true, "User must have a last name!"],
      validate: [isAlpha, "Last name must contain only letters!"],
      minlength: 3,
      maxlength: 20,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      validate: [isEmail, "User must have a valid email address!"],
      unique: true,
    },

    stateOfResidence: {
      type: String,
      required: [true, "State of residence is required!"],
      trim: true,
      enum: {
        values: ng_states,
        message: "Select a state in Nigeria!",
      },
    },

    account_type: {
      type: String,
      required: [true, "Specify an account type!"],
      trim: true,
      enum: {
        values: ["personal", "vendor"],
        message: "Account type can be either 'personal', or 'vendor'",
      },
      default: "personal",
    },

    business_category: {
      type: String,
      trim: true,
      enum: {
        values: business_category,
        message: "Unsupported business category",
      },
    },

    products: [{ type: mongoose.Schema.Types.ObjectId, ref: "Product" }],

    phone: {
      type: String,
      trim: true,
      required: true,
      minlength: 10,
      maxlength: 15,
    },

    gender: {
      type: String,
      enum: {
        values: ["male", "female"],
        message: "Please choose a valid gender",
      },
      trim: true,
    },

    location: {
      type: String,
      trim: true,
    },

    password: {
      type: String,
      required: [true, "Password is required!"],
    },

    verified: {
      type: Boolean,
      default: false,
    },

    avatar: {
      type: String,
      trim: true,
    },

    termsOfService: {
      type: Boolean,
      default: false,
    },

    slug: {
      type: String,
      trim: true,
      unique: true,
    },

    referrer: {
      type: String,
      trim: true,
    },

    business_name: {
      type: String,
      trim: true,
    },

    addresses: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Address",
        autopopulate: true,
      },
    ],

    other_category: {
      type: String,
      trim: true,
    },
  },

  {
    timestamps: true,
    toObject: transformSchema(["password"]),
    toJSON: transformSchema(["password"]),
  }
);

// plugin
userSchema.plugin(require("mongoose-autopopulate"));

// Indexing the doc for quick fetch
userSchema.index({ email: 1 }, { unique: true });

// Schema pre-save middlewares
userSchema.pre("save", async function (next) {
  if (this.isNew) {
    const { randomUUID } = new ShortUniqueId({ length: 10 });
    this.slug = `${this.firstName.toLowerCase()}-${this.lastName.toLowerCase()}-${randomUUID()}`;
  }

  if (!this.isModified("password")) return next();

  this.password = await bcrypt.hash(this.password, 10);
});

// cascade-delete all documents associated with user
userSchema.post("findOneAndDelete", async function (doc) {
  await Promise.all([
    mongoose.model("Address").deleteMany({ belongsTo: doc._id }),
    mongoose.model("Shipment").deleteMany({ createdBy: doc._id }),
  ]);
});

// Schema statics
userSchema.statics.findByEmail = async function (email) {
  return await this.findOne({ email });
};

userSchema.statics.findBySlug = async function (slug) {
  return await this.findOne({ slug });
};

userSchema.statics.findByReferrer = async function (referrer) {
  return await this.findOne({ referrer });
};

userSchema.statics.findByEmailIncludePassword = async function (email) {
  return await this.findOne({ email }).select("+password");
};

userSchema.statics.findByIdIncludePassword = async function (_id) {
  return await this.findOne({ _id }).select("+password");
};

// Schema methods
userSchema.methods.verifyPassword = async function (password: string) {
  return await bcrypt.compare(password, this.password);
};

userSchema.methods.createAccessToken = function (expiresAt?: number) {
  return jwt.sign({ userID: this._id }, envs.jwtSecret, {
    expiresIn: expiresAt || envs.jwtExpiration,
  });
};

userSchema.methods.createResetPasswordToken = function (
  length?: number,
  exp?: number
) {
  const { code, expiresAt } = getRandomNumbers(length, exp);

  const data = { code, expiresAt, email: this.email };

  const token = jwt.sign(data, envs.jwtSecret, {
    expiresIn: expiresAt.toString() || envs.jwtExpiration,
  });

  return { ...data, token };
};

userSchema.methods.createEmailVerificationToken = function (length?: number) {
  const { code } = getRandomNumbers(length);

  const data = {
    code,
    email: this.email,
    username: `${this.firstName} ${this.lastName}`,
  };

  const token = jwt.sign(data, envs.jwtSecret, {
    expiresIn: "365d",
  });

  return { ...data, token };
};

export const User = mongoose.model<IUser, IUserModel>("User", userSchema);
