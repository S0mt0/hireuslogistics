import mongoose from "mongoose";
import { isEmail } from "validator";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { IRider, IRiderModel } from "../../../rider/database/interface";
import {
  getRandomNumbers,
  identityTypes,
  transformSchema,
} from "../../../../library";
import { envs } from "../../../../config";

const riderSchema = new mongoose.Schema<IRider, IRiderModel>(
  {
    first_name: {
      type: String,
      required: [true, "First name is required"],
    },

    last_name: {
      type: String,
      required: [true, "Last name is required"],
    },

    contact: {
      email: {
        type: String,
        required: [true, "Email address is required"],
        trim: true,
        unique: true,
        validate: [isEmail, "`{VALUE}` is not a valid email"],
      },

      phone: [String],

      address: {
        country: {
          type: String,
          required: true,
          trim: true,
        },

        state: { type: String, required: true, trim: true },

        city: { type: String, required: true, trim: true },

        postal_code: { type: String, required: true, trim: true },

        name: { type: String, required: true, trim: true },
      },
    },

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
      required: [true, "Password is required"],
    },

    username: {
      type: String,
      required: [true, "Username is required"],
      unique: true,
    },

    plate_number: {
      type: String,
      required: [true, "Plate number is required"],
    },

    identity: [
      {
        type: { type: String, required: true, enum: identityTypes },

        url: {
          type: String,
          required: true,
        },
      },
    ],

    guarantor: [
      {
        name: {
          type: String,
          required: [true, "Name of guarantor is required"],
        },
        phone: {
          type: String,
          required: [true, "Phone number of guarantor is required"],
        },
        address: String,
      },
    ],

    bike_brand: {
      type: String,
      required: [true, "Bike brand is required"],
    },

    company_id_number: {
      type: String,
      required: [true, "Company ID number is required!"],
    },

    presence: {
      type: String,
      default: "offline",
    },

    company: { type: mongoose.Schema.Types.ObjectId, ref: "Company" },

    shipment_history: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Shipment",
      },
    ],

    reviews: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Review",
      },
    ],

    reports: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Report",
      },
    ],

    account_type: {
      type: String,
      default: "rider",
    },

    roles: {
      type: [String],
      default: ["user"],
    },

    company_id: String,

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
      default: "active",
    },

    bio: { type: String, trim: true, minlength: 10, maxlength: 400 },

    analytics: {
      total_income: Number,
      total_shipments: Number,
    },
  },

  {
    timestamps: true,
    toObject: transformSchema(["verified_email", "password", "account_type"]),
    toJSON: transformSchema(["verified_email", "password", "account_type"]),
  }
);

// plugin
riderSchema.plugin(require("mongoose-autopopulate"));

// Indexing the doc for quick fetch
riderSchema.index({ rider_name: 1 }, { unique: true });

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
  return await this.findOne({ contact: { email } });
};

riderSchema.statics.findAllByStatus = async function (status) {
  return await this.find({ status });
};

// Schema methods
riderSchema.methods.verifyPassword = async function (password: string) {
  return await bcrypt.compare(password, this.password);
};

riderSchema.methods.createAccessToken = function (expiresAt?: number | string) {
  return jwt.sign(
    { userId: this._id, roles: this.roles, account_type: this.account_type },
    envs.jwtSecret,
    {
      expiresIn: expiresAt || envs.jwtExpiration,
    }
  );
};

riderSchema.methods.createResetPasswordToken = function (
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

riderSchema.methods.createEmailVerificationToken = function (length?: number) {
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

export const Rider = mongoose.model<IRider, IRiderModel>("Rider", riderSchema);
