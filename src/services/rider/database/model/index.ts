import mongoose from "mongoose";
import { isEmail } from "validator";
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

    avatarUrl: {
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

        idUrl: {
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
        address_text: String,
      },
    ],

    bike_brand: {
      type: String,
      required: [true, "Bike brand is required"],
    },

    company_id_number: {
      type: String,
      required: [true, "Company ID number is required"],
    },

    presence: {
      type: String,
      default: "offline",
    },

    company: { type: mongoose.Schema.Types.ObjectId, ref: "Company" },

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

    rider_id: {
      type: String,
      default: generateId(8),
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
  return await this.findOne({ contact: { email } });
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
      expiresIn: expiresAt || timeIn.days[3],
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
    expiresIn: expiresAt || timeIn.hours[1],
  });

  return { ...data, token };
};

riderSchema.methods.createEmailVerificationToken = function (
  length?: number,
  exp?: number
) {
  const { code } = getRandomNumbers(length);

  const data = {
    code,
    email: this.contact.email,
    account_type: this.account_type,
  };

  const token = jwt.sign(data, envs.jwtSecret, {
    expiresIn: exp || timeIn.hours[1],
  });

  return { ...data, token };
};

export const Rider = mongoose.model<IRider, IRiderModel>("Rider", riderSchema);
