import mongoose from "mongoose";
import { isAlpha, isEmail } from "validator";
import ShortUniqueId from "short-unique-id";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import paginate from "mongoose-paginate-v2";
import aggregatePaginate from "mongoose-aggregate-paginate-v2";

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
      required: [true, "User Must Have A First Name!"],
      validate: [isAlpha, "First Name Must Contain Only Letters!"],
      minlength: 3,
      maxlength: 40,
      trim: true,
    },

    lastName: {
      type: String,
      required: [true, "User Must Have A Last Name!"],
      validate: [isAlpha, "Last Name Must Contain Only Letters!"],
      minlength: 3,
      maxlength: 20,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      validate: [isEmail, "User Must Have A Valid Email Address!"],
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
        message: "Unsupported business category!",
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

    address: {
      type: String,
      trim: true,
    },

    password: {
      type: String,
      required: [true, "Password Is Required!"],
    },

    verified: {
      type: Boolean,
      default: false,
    },

    avatar: {
      type: String,
      trim: true,
      default: "",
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

    location: {
      type: { type: String },
      coordinates: [Number],
    },

    longitude: {
      type: Number,
      trim: true,
    },

    latitude: {
      type: Number,
      trim: true,
    },
  },

  {
    timestamps: true,
    toObject: transformSchema(["password"]),
    toJSON: transformSchema(["password"]),
  }
);

// Plugins
// userSchema.plugin(paginate);
// userSchema.plugin(aggregatePaginate);

// Indexing the doc for quick fetch
userSchema.index({ email: 1, deletedAt: 1 }, { unique: true });
userSchema.index({ slug: 1 });
userSchema.index({ location: "2dsphere" });

// Schema pre-save middlewares
userSchema.pre("save", async function (next) {
  if (this.isNew) {
    const { randomUUID } = new ShortUniqueId({ length: 10 });
    this.slug = `${this.firstName.toLowerCase()}-${this.lastName.toLowerCase()}-${randomUUID()}`;
  }

  if (!this.isModified("password")) next();

  this.password = await bcrypt.hash(this.password, 10);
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
