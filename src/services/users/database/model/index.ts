import mongoose from "mongoose";
import { isDate, isEmail } from "validator";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { IUser, IUserModel, Virtuals } from "../../database/interface";

import {
  business_category,
  getRandomNumbers,
  isModelRegistered,
  transformSchema,
} from "../../../../library";
import { envs, timeIn } from "../../../../config";
import { IAddress } from "types";

const AddressSchema = new mongoose.Schema<IAddress>(
  {
    addressId: {
      type: String,
      required: true,
      unique: true,
    },

    location: {
      type: { type: String, default: "Point" },
      coordinates: {
        type: [Number],
        required: [true, "Coordinates are required"],
      },
    },

    longitude: {
      type: Number,
      required: [true, "Longitude is required"],
    },

    latitude: {
      type: Number,
      required: [true, "Latitude is required"],
    },

    address_text: {
      type: String,
      trim: true,
    },

    country: {
      type: String,
      trim: true,
      required: [true, "Country is required"],
    },

    state: {
      type: String,
      required: [true, "State is required"],

      trim: true,
    },
  }
  // { _id: false }
);

const userSchema = new mongoose.Schema<IUser, IUserModel, Virtuals>(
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

    suspendedAt: {
      type: Date,
      validate: [isDate, "Invalid Date"],
    },

    resumeAt: {
      type: Date,
      validate: [isDate, "Invalid Date"],
    },

    phone: [String],

    avatarUrl: {
      type: String,
      default:
        "https://cdn.pixabay.com/photo/2018/11/13/22/01/avatar-3814081_960_720.png",
    },

    verified_email: {
      type: Boolean,
      default: false,
    },

    password: {
      type: String,
      required: [true, "Password is required"],
    },

    state_of_residence: {
      type: String,
      required: [
        function () {
          return this.account_type !== "admin";
        },
        "State of residence is required",
      ],
    },

    business_name: {
      type: String,
      required: [
        function () {
          return this.account_type === "vendor";
        },
        "Business name is required",
      ],
    },

    business_category: {
      type: String,
      enum: {
        values: business_category,
        message: "`{VALUE}` is not supported",
      },
      required: [
        function () {
          return this.account_type === "vendor";
        },
        "Business category is required",
      ],
    },

    other_category: String,

    referrer: String,

    defaultCount: { type: Number, default: 0, max: 3 },

    status: {
      type: String,
      enum: ["active", "suspended"],
      default: "active",
    },

    account_type: {
      type: String,
      enum: ["admin", "personal", "vendor"],
      required: true,
    },

    roles: {
      type: [String],
      default: ["user"],
    },

    gender: { type: String, enum: ["male", "female"] },

    terms_of_service: {
      type: Boolean,
      default: false,
    },

    addresses: [
      {
        addressId: {
          type: String,
          required: true,
        },

        location: {
          type: { type: String, default: "Point" },
          coordinates: { type: [Number], required: true },
        },

        longitude: {
          type: Number,
          required: [true, "Longitude is required"],
        },

        latitude: {
          type: Number,
          required: [true, "Latitude is required"],
        },

        address_text: {
          type: String,
          trim: true,
        },

        country: {
          type: String,
          trim: true,
          required: [true, "Country is required"],
        },

        state: {
          type: String,
          required: [true, "State of residence is required"],
          trim: true,
        },
      },
    ],

    products: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        autopopulate: function () {
          if (isModelRegistered("Product")) {
            return true;
          } else {
            return false;
          }
        },
      },
    ],

    bio: { type: String, trim: true, minlength: 5, maxlength: 400 },

    refresh_token: String,
  },

  {
    timestamps: true,
    toObject: transformSchema([
      "verified_email",
      "password",
      "terms_of_service",
      "refresh_token",
      "defaultCount",
      "suspendedAt",
      "resumeAt",
    ]),
    toJSON: transformSchema([
      "verified_email",
      "password",
      "terms_of_service",
      "refresh_token",
      "defaultCount",
      "suspendedAt",
      "resumeAt",
    ]),
  }
);

// plugin
userSchema.plugin(require("mongoose-autopopulate"));

// Indexing the doc for quick fetch
userSchema.index({ email: 1 }, { unique: true });

// virtuals
userSchema.virtual("fullName").get(function () {
  return `${this.first_name} ${this.last_name}`;
});

// Schema pre-save middlewares
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  this.password = await bcrypt.hash(this.password, 10);
});

// Schema statics
userSchema.statics.findByEmail = async function (email) {
  return await this.findOne({ email });
};

userSchema.statics.findByAllByReferrer = async function (referrer) {
  return await this.find({ referrer });
};

// Schema methods
userSchema.methods.verifyPassword = async function (password: string) {
  return await bcrypt.compare(password, this.password);
};

userSchema.methods.createAccessToken = function (
  expiresAt?: number | string | undefined
) {
  return jwt.sign(
    { userId: this._id, roles: this.roles, account_type: this.account_type },
    envs.jwtSecret,
    {
      expiresIn: `${expiresAt || timeIn.days[3]}`,
    }
  );
};

userSchema.methods.createResetPasswordToken = function (
  length?: number,
  exp?: number
) {
  const { code } = getRandomNumbers(length);

  const data = {
    code,
    email: this.email,
    account_type: this.account_type,
  };

  const token = jwt.sign(data, envs.jwtSecret, {
    expiresIn: `${exp || timeIn.minutes[15]}`,
  });

  return { ...data, token };
};

userSchema.methods.createEmailVerificationToken = function (
  length?: number,
  exp?: number
) {
  const { code } = getRandomNumbers(length);

  const data = {
    code,
    email: this.email,
    account_type: this.account_type,
  };

  const token = jwt.sign(data, envs.jwtSecret, {
    expiresIn: `${exp || timeIn.hours[1]}`,
  });

  return { ...data, token };
};

export const User = mongoose.model<IUser, IUserModel>("User", userSchema);
