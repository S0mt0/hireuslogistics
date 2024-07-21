import mongoose from "mongoose";
import { isDate, isEmail } from "validator";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { ICompany, ICompanyModel } from "..";

import {
  generateId,
  getRandomNumbers,
  transformSchema,
} from "../../../../library";
import { envs, timeIn } from "../../../../config";

const companySchema = new mongoose.Schema<ICompany, ICompanyModel>(
  {
    company_name: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
      minlength: 4,
      unique: true,
    },

    contact: {
      email: {
        type: String,
        required: [true, "Email address is required"],
        trim: true,
        unique: true,
        validate: [isEmail, "`{VALUE}` is not a valid email!"],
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

        address_text: String,
      },
    },

    verified_email: {
      type: Boolean,
      default: false,
    },

    referrer: String,

    terms_of_service: {
      type: Boolean,
      default: false,
    },

    status: {
      type: String,
      default: "active",
    },

    defaultCount: {
      type: Number,
      default: 0,
      max: 0,
    },

    suspendedAt: {
      type: Date,
      validate: [isDate, "Invalid Date"],
    },

    unsuspendAt: {
      type: Date,
      validate: [isDate, "Invalid Date"],
    },

    company_id: {
      type: String,
      default: generateId(6),
    },

    roles: {
      type: [String],
      default: ["manager", "company"],
    },

    account_type: {
      type: String,
      default: "company",
    },

    password: { type: String, required: [true, "Password is required"] },

    about: { type: String, trim: true, minlength: 10, maxlength: 400 },

    logoUrl: {
      type: String,
      default:
        "https://res.cloudinary.com/doszbexiw/image/upload/v1720384759/company_logo_j3rab6.jpg",
    },
  },

  {
    timestamps: true,
    toObject: transformSchema([
      "verified_email",
      "terms_of_service",
      "password",
      "defaultCount",
      "suspendedAt",
      "unsuspendAt",
    ]),
    toJSON: transformSchema([
      "verified_email",
      "terms_of_service",
      "password",
      "defaultCount",
      "suspendedAt",
      "unsuspendAt",
    ]),
  }
);

// Indexing the doc for quick fetch
companySchema.index({ company_id: 1 }, { unique: true });

// Schema pre-save middlewares
companySchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  this.password = await bcrypt.hash(this.password, 10);
});

// cascade-delete all documents associated with company when a company user deletes their account
companySchema.post("findOneAndDelete", async function (doc) {
  await mongoose.model("Rider").deleteMany({ company: doc._id });
});

// Schema statics
companySchema.statics.findByEmail = async function (email) {
  return await this.findOne({ "contact.email": email });
};

companySchema.statics.findByCompanyName = async function (name) {
  return await this.findOne({ company_name: name });
};

companySchema.statics.findAllByStatus = async function (status) {
  return await this.find({ status });
};

// Schema methods
companySchema.methods.verifyPassword = async function (password: string) {
  return await bcrypt.compare(password, this.password);
};

companySchema.methods.createAccessToken = function (
  expiresAt?: number | string | undefined
) {
  return jwt.sign(
    { userId: this._id, account_type: this.account_type, roles: this.roles },
    envs.jwtSecret,
    {
      expiresIn: `${expiresAt || timeIn.days[3]}`,
    }
  );
};

companySchema.methods.createResetPasswordToken = function (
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
    expiresIn: `${expiresAt || timeIn.minutes[15]}`,
  });

  return { ...data, token };
};

companySchema.methods.createEmailVerificationToken = function (
  length?: number,
  exp?: number | string
) {
  const { code } = getRandomNumbers(length);

  const data = {
    code,
    email: this.contact.email,
    account_type: this.account_type,
  };

  const token = jwt.sign(data, envs.jwtSecret, {
    expiresIn: `${exp || timeIn.hours[1]}`,
  });

  return { ...data, token };
};

export const CompanyAccount = mongoose.model<ICompany, ICompanyModel>(
  "Company",
  companySchema
);
