import mongoose from "mongoose";
import { isEmail } from "validator";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import {
  IPersonal,
  IPersonalModel,
  Virtuals,
} from "../../../personal/database/interface";
import { getRandomNumbers, transformSchema } from "../../../../library";
import { envs } from "../../../../config";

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
      required: [true, "Password is required!"],
    },

    stateOfResidence: {
      type: String,
      required: [true, "State of residence is required!"],
    },

    referrer: String,

    account_type: {
      type: String,
      default: "personal",
    },

    gender: String,

    terms_of_service: {
      type: Boolean,
      default: false,
    },

    addresses: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Address",
        autopopulate: true,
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
      "account_type",
      "terms_of_service",
    ]),
    toJSON: transformSchema([
      "verified_email",
      "password",
      "account_type",
      "terms_of_service",
    ]),
  }
);

// plugin
personalSchema.plugin(require("mongoose-autopopulate"));

// Indexing the doc for quick fetch
personalSchema.index({ personal_name: 1 }, { unique: true });

// virtuals
personalSchema.virtual("fullName").get(function () {
  return `${this.first_name} ${this.last_name}`;
});

// Schema pre-save middlewares
personalSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  this.password = await bcrypt.hash(this.password, 10);
});

// cascade-delete all documents associated with personal when a personal user deletes their account
personalSchema.post("findOneAndDelete", async function (doc) {
  await mongoose.model("Address").deleteMany({ belongsTo: doc._id });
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
      expiresIn: expiresAt || envs.jwtExpiration,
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
    email: this.contact.email,
    account_type: this.account_type,
  };

  const token = jwt.sign(data, envs.jwtSecret, {
    expiresIn: expiresAt.toString() || envs.jwtExpiration,
  });

  return { ...data, token };
};

personalSchema.methods.createEmailVerificationToken = function (
  length?: number
) {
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

export const PersonalAccount = mongoose.model<IPersonal, IPersonalModel>(
  "Personal",
  personalSchema
);
