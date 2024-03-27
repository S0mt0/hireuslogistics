import mongoose from "mongoose";
import { isAlpha, isEmail } from "validator";
import ShortUniqueId from "short-unique-id";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import paginate from "mongoose-paginate-v2";
import aggregatePaginate from "mongoose-aggregate-paginate-v2";

import { IUser, IUserModel } from "../interface";
import { ng_states, transformSchema } from "../../../../library";
import { envs } from "../../../../config";

const userSchema = new mongoose.Schema<IUser>(
  {
    firstName: {
      type: String,
      required: [true, "User Must Have A First Name!"],
      validate: [isAlpha, "First Name Must Contain Only Letters!"],
      minlength: 3,
      maxlength: 40,
      trim: true,
      // lowercase: true,
    },

    lastName: {
      type: String,
      required: [true, "User Must Have A Last Name!"],
      validate: [isAlpha, "Last Name Must Contain Only Letters!"],
      minlength: 3,
      maxlength: 20,
      trim: true,
      // lowercase: true,
    },

    email: {
      type: String,
      required: true,
      validate: [isEmail, "User Must Have A Valid Email Address!"],
      unique: true,
      // lowercase: true,
    },

    stateOfResidence: {
      type: String,
      required: [true, "State Of Residence Is Required!"],
      trim: true,
      // lowercase: true,
      enum: {
        values: [...ng_states],
        message: "Invalid State. Select A State In Nigeria!",
      },
    },

    phone: {
      type: String,
      trim: true,
      required: true,
      minlength: 10,
      maxlength: 15,
    },

    gender: {
      type: String,
      // lowercase: true,
      enum: {
        values: ["male", "female"],
        message: "Please choose a valid gender",
      },
      trim: true,
    },

    dob: {
      type: Date,
      trim: true,
      default: Date.now(),
    },

    address: {
      type: String,
      // lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: [true, "Password Is Required!"],
      trim: true,
    },

    work: {
      type: Boolean,
      default: false,
    },

    verified: {
      type: Boolean,
      default: false,
    },

    image: {
      type: String,
      trim: true,
      default: "",
    },

    selfie: {
      type: String,
      trim: true,
      default: "",
    },

    deleted: {
      type: Boolean,
      default: false,
    },

    deletedAt: {
      type: Date,
    },

    slug: {
      type: String,
      trim: true,
      // lowercase: true,
      unique: true,
    },

    referrer: {
      type: String,
      trim: true,
      // lowercase: true,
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

    deviceToken: {
      type: String,
    },
  },

  {
    timestamps: true,
    toObject: transformSchema(["password"]),
    toJSON: transformSchema(["password"]),
  }
);

// Plugins
userSchema.plugin(paginate);
userSchema.plugin(aggregatePaginate);

// Indexing the doc for quick fetch
userSchema.index({ email: 1, deletedAt: 1 }, { unique: true });
userSchema.index({ slug: 1 });
userSchema.index({ location: "2dsphere" });

// Schema pre-save middlewares
userSchema.pre("save", async function (next) {
  if (this.isNew) {
    const { randomUUID } = new ShortUniqueId({ length: 10 });
    this.slug = `${this.firstName.toLowerCase()}-${this.lastName.toLowerCase()}-${randomUUID()}`;
    this.password = await bcrypt.hash(this.password, 10);
  }

  if (this.isModified("password"))
    this.password = await bcrypt.hash(this.password, 10);

  next();
});

// Schema statics
userSchema.statics.findByEmail = async function (email) {
  return await this.findOne({ email, deleted: false });
};

userSchema.statics.findBySlug = async function (slug) {
  return await this.findOne({ slug, deleted: false });
};

userSchema.statics.findByEmailIncludePassword = async function (email: string) {
  return await this.findOne({ email, deleted: false }).select("+password");
};

// Schema methods
userSchema.methods.verifyPassword = async function (password: string) {
  return await bcrypt.compare(password, this.password);
};

userSchema.methods.createAccessToken = function () {
  return jwt.sign({ userID: this._id }, envs.jwtAccessTokenSecret, {
    expiresIn: envs.jwtAccessTokenExpiration,
  });
};

userSchema.methods.createRefreshToken = function () {
  return jwt.sign({ userID: this._id }, envs.jwtRefreshTokenSecret, {
    expiresIn: envs.jwtRefreshTokenExpiration,
  });
};

export const User = mongoose.model<IUser, IUserModel>("User", userSchema);
