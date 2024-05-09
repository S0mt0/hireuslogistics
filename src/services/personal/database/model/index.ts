import mongoose from "mongoose";
import { isEmail } from "validator";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { IPersonal, IPersonalModel, Virtuals } from "..";

import { getRandomNumbers, transformSchema } from "../../../../library";
import { envs, timeIn } from "../../../../config";

const personalSchema = new mongoose.Schema<IPersonal, IPersonalModel, Virtuals>(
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
      required: [true, "Password is required"],
    },

    state_of_residence: {
      type: String,
      required: [true, "State of residence is required"],
    },

    referrer: String,

    account_type: {
      type: String,
      default: "personal",
    },

    gender: { type: String, enum: ["male", "female"] },

    terms_of_service: {
      type: Boolean,
      default: false,
    },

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
      default: ["user"],
    },
  },

  {
    timestamps: true,
    toObject: transformSchema([
      "verified_email",
      "password",
      "terms_of_service",
    ]),
    toJSON: transformSchema(["verified_email", "password", "terms_of_service"]),
  }
);

// Indexing the doc for quick fetch
personalSchema.index({ email: 1 }, { unique: true });

// virtuals
personalSchema.virtual("fullName").get(function () {
  return `${this.first_name} ${this.last_name}`;
});

// Schema pre-save middlewares
personalSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  this.password = await bcrypt.hash(this.password, 10);
});

// Schema statics
personalSchema.statics.findByEmail = async function (email) {
  return await this.findOne({ email });
};

personalSchema.statics.findByAllByReferrer = async function (referrer) {
  return await this.find({ referrer });
};

// Schema methods
personalSchema.methods.verifyPassword = async function (password: string) {
  return await bcrypt.compare(password, this.password);
};

personalSchema.methods.createAccessToken = function (
  expiresAt?: number | string
) {
  return jwt.sign(
    { userId: this._id, account_type: this.account_type, roles: this.roles },
    envs.jwtSecret,
    {
      expiresIn: expiresAt || timeIn.days[3],
    }
  );
};

personalSchema.methods.createResetPasswordToken = function (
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

personalSchema.methods.createEmailVerificationToken = function (
  length?: number,
  expiresAt?: number
) {
  const { code } = getRandomNumbers(length);

  const data = {
    code,
    email: this.email,
    account_type: this.account_type,
  };

  const token = jwt.sign(data, envs.jwtSecret, {
    expiresIn: expiresAt || timeIn.hours[1],
  });

  return { ...data, token };
};

export const PersonalAccount = mongoose.model<IPersonal, IPersonalModel>(
  "Personal",
  personalSchema
);
