import mongoose from "mongoose";
import { isDate, isEmail } from "validator";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { IRider, IRiderModel } from "..";

import {
  generateId,
  getRandomNumbers,
  identityTypes,
  transformSchema,
} from "../../../../library";
import { envs, timeIn } from "../../../../config";
import { IAddress, Virtuals } from "../../../../types";

const AddressSchema = new mongoose.Schema<Omit<IAddress, "addressId">>(
  {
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

const riderSchema = new mongoose.Schema<IRider, IRiderModel, Virtuals>(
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
      validate: [isEmail, "`{VALUE}` is not a valid email"],
    },

    phone: {
      type: String,
      required: true,
    },

    address: {
      type: AddressSchema,
      required: false,
      default: null,
    },

    defaultAddress: { type: Boolean, default: true },

    avatarUrl: {
      type: String,
      trim: true,
      default:
        "https://media.istockphoto.com/id/1367110430/photo/delivery-man-backpack-using-motorcycles-copy-space-for-text.jpg?s=612x612&w=0&k=20&c=MFCH3i8p1UixPJq_LxUqnSi2bUdlPiqbZXuym92b8tI=",
    },

    verified_email: {
      type: Boolean,
      default: false,
    },

    password: {
      type: String,
      required: [true, "Password is required"],
    },

    plate_number: {
      type: String,
      required: [true, "Plate number is required"],
    },

    identity: [
      {
        type: { type: String, required: true, enum: identityTypes },

        idUrl: {
          type: String,
          required: true,
        },
      },
    ],

    guarantor: {
      name: {
        type: String,
        required: [true, "Name of guarantor is required"],
      },
      phone: {
        type: String,
        required: [true, "Phone number of guarantor is required"],
      },
      address_text: String,
    },

    bike_brand: {
      type: String,
      required: [true, "Bike brand is required"],
    },

    presence: {
      type: String,
      enum: ["offline", "online"],
      default: "online",
    },

    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      autopopulate: {
        select: "company_name logoUrl contact.email contact.phone about",
      },
      select: false,
    },

    defaultCount: {
      type: Number,
      default: 0,
      max: 3,
    },

    suspendedAt: {
      type: Date,
      validate: [isDate, "Invalid Date"],
    },

    unsuspendAt: {
      type: Date,
      validate: [isDate, "Invalid Date"],
    },

    account_type: {
      type: String,
      default: "rider",
    },

    roles: {
      type: [String],
      default: ["rider"],
    },

    company_id: String,

    rider_id: {
      type: String,
      default: generateId(6),
    },

    engaged: {
      type: Boolean,
      default: false,
    },

    verified_kyc: {
      type: Boolean,
      default: false,
    },

    status: {
      type: String,
      enum: ["active", "suspended"],
      default: "active",
    },

    bio: { type: String, trim: true, minlength: 10, maxlength: 400 },

    last_notified: {
      type: Date,
      default: null,
    },

    notification_count: { type: Number, default: 0 },

    outstanding_commision: { type: Number, default: 0 },

    gender: { type: String, enum: ["male", "female"] },
  },

  {
    timestamps: true,
    toObject: transformSchema([
      "verified_email",
      "password",
      "account_type",
      "defaultCount",
      "suspendedAt",
      "unsuspendAt",
      "last_notified",
      "notification_count",
    ]),
    toJSON: transformSchema([
      "verified_email",
      "password",
      "account_type",
      "defaultCount",
      "suspendedAt",
      "unsuspendAt",
      "last_notified",
      "notification_count",
    ]),
  }
);

// plugin
riderSchema.plugin(require("mongoose-autopopulate"));

riderSchema.index({ "address.location": "2dsphere", presence: 1 });

// virtuals
riderSchema.virtual("fullName").get(function () {
  return `${this.first_name} ${this.last_name}`;
});

// Schema pre-save middlewares
riderSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  this.password = await bcrypt.hash(this.password, 10);
});

// Schema statics
riderSchema.statics.findByEmail = async function (email) {
  return await this.findOne({ email });
};

riderSchema.statics.findAllByStatus = async function (status) {
  return await this.find({ status });
};

// Schema methods
riderSchema.methods.verifyPassword = async function (password: string) {
  return await bcrypt.compare(password, this.password);
};

riderSchema.methods.createAccessToken = function (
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

riderSchema.methods.createResetPasswordToken = function (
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

riderSchema.methods.createEmailVerificationToken = function (
  length?: number,
  exp?: number
) {
  const { code } = getRandomNumbers(length, exp);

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

export const Rider = mongoose.model<IRider, IRiderModel>("Rider", riderSchema);
