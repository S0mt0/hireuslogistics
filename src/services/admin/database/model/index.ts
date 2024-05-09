import mongoose from "mongoose";
import { isEmail } from "validator";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { IAdmin, IAdminModel, Virtuals } from "..";

import { getRandomNumbers, transformSchema } from "../../../../library";
import { envs, timeIn } from "../../../../config";

const adminSchema = new mongoose.Schema<IAdmin, IAdminModel, Virtuals>(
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
      required: [true, "Password is required"],
    },

    account_type: {
      type: String,
      default: "admin",
    },

    gender: { type: String, enum: ["male", "female"] },

    addresses: [
      {
        id: {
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

        name: {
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

    bio: { type: String, trim: true, minlength: 10, maxlength: 400 },

    roles: {
      type: [String],
      default: ["admin", "user", "super admin"],
    },
  },

  {
    timestamps: true,
    toObject: transformSchema(["verified_email", "password"]),
    toJSON: transformSchema(["verified_email", "password"]),
  }
);

// Indexing the doc for quick fetch
adminSchema.index({ email: 1 }, { unique: true });

// virtuals
adminSchema.virtual("fullName").get(function () {
  return `${this.first_name} ${this.last_name}`;
});

// Schema pre-save middlewares
adminSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  this.password = await bcrypt.hash(this.password, 10);
});

// Schema statics
adminSchema.statics.findByEmail = async function (email) {
  return await this.findOne({ email });
};

// Schema methods
adminSchema.methods.verifyPassword = async function (password: string) {
  return await bcrypt.compare(password, this.password);
};

adminSchema.methods.createAccessToken = function (expiresAt?: number | string) {
  return jwt.sign(
    { userId: this._id, roles: this.roles, account_type: this.account_type },
    envs.jwtSecret,
    {
      expiresIn: expiresAt || timeIn.days[3],
    }
  );
};

adminSchema.methods.createResetPasswordToken = function (
  length?: number,
  exp?: number
) {
  const { code, expiresAt } = getRandomNumbers(length, exp);

  const data = {
    code,
    expiresAt,
    email: this.email,
    account_type: this.account_type,
  };

  const token = jwt.sign(data, envs.jwtSecret, {
    expiresIn: expiresAt || timeIn.hours[1],
  });

  return { ...data, token };
};

adminSchema.methods.createEmailVerificationToken = function (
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
    expiresIn: exp || timeIn.hours[1],
  });

  return { ...data, token };
};

export const AdminAccount = mongoose.model<IAdmin, IAdminModel>(
  "Admin",
  adminSchema
);
