import mongoose from "mongoose";
import { isDate, isEmail } from "validator";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { IAgent, IAgentModel } from "../../database/interface";

import {

  getRandomNumbers,
  isModelRegistered,
  transformSchema,
} from "../../../../library";
import {
  envs,
  PROFILE_IMGS_COLLECTIONS_LIST,
  PROFILE_IMGS_NAME_LIST,
  timeIn,
} from "../../../../config";
import { IAddress, Virtuals } from "../../../../types";

const AddressSchema = new mongoose.Schema<IAddress>(
  {
    addressId: {
      type: String,
      required: true,
      // unique: true,
      default: "hghggtty",
    },

    location: {
      type: { type: String, default: "Point" },
      coordinates: {
        type: [Number],
        default: function () {
          return [this.longitude, this.latitude] as number[];
        },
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
  },
  {
    _id: false,
    toObject: transformSchema(["location"]),
    toJSON: transformSchema(["location"]),
  }
);

AddressSchema.pre("save", function () {
  if (this.isModified(["longitude", "latitude"])) {
    this.location.coordinates = [this.longitude, this.latitude];
  }
});

const agentSchema = new mongoose.Schema<IAgent, IAgentModel, Virtuals>(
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
      validate: [isEmail, "`{VALUE}` is not a valid email!"],
    },

    promoCode: String,
   
    suspendedAt: Date,

    unsuspendAt: Date,

    phone: [String],

    avatarUrl: {
      type: String,
      default: () =>
        `https://api.dicebear.com/6.x/${PROFILE_IMGS_COLLECTIONS_LIST[Math.floor(Math.random() * PROFILE_IMGS_COLLECTIONS_LIST?.length)]}/svg?seed=${PROFILE_IMGS_NAME_LIST[Math.floor(Math.random() * PROFILE_IMGS_NAME_LIST?.length)]}`,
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

    defaultAddress: { type: Boolean, default: true },

    defaultCount: { type: Number, default: 0, max: 3 },

    status: {
      type: String,
      enum: ["active", "suspended"],
      default: "active",
    },

    account_type: {
      type: String,
      default: "agent",
    },

    roles: {
      type: [String],
      default: ["agent"],
    },

    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      autopopulate: {
        select: "fullname contact.email",
      },
    },

    gender: { type: String, enum: ["male", "female"] },

    terms_of_service: {
      type: Boolean,
      default: false,
    },

    addresses: [AddressSchema],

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
      "unsuspendAt",
    ]),
    toJSON: transformSchema([
      "verified_email",
      "password",
      "terms_of_service",
      "refresh_token",
      "defaultCount",
      "suspendedAt",
      "unsuspendAt",
    ]),
  }
);

// plugin
agentSchema.plugin(require("mongoose-autopopulate"));

// Indexing the doc for quick fetch
agentSchema.index({ email: 1 }, { unique: true });

// virtuals
agentSchema.virtual("fullName").get(function () {
  return `${this.first_name} ${this.last_name}`;
});

// Schema pre-save middlewares
agentSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  this.password = await bcrypt.hash(this.password, 10);
});

// Schema statics
agentSchema.statics.findByEmail = async function (email) {
  return await this.findOne({ email });
};

agentSchema.statics.findByAllByReferrer = async function (referrer) {
  return await this.find({ referrer });
};

// Schema methods
agentSchema.methods.verifyPassword = async function (password: string) {
  return await bcrypt.compare(password, this.password);
};

agentSchema.methods.createAccessToken = function (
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

agentSchema.methods.createResetPasswordToken = function (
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


agentSchema.methods.createEmailVerificationToken = function (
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


export const Agent = mongoose.model<IAgent, IAgentModel>("Agent", agentSchema);
