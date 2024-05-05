import mongoose from "mongoose";
import { isEmail } from "validator";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import {
  IAdmin,
  IAdminModel,
  Virtuals,
} from "../../../admin/database/interface";
import { getRandomNumbers, transformSchema } from "../../../../library";
import { envs } from "../../../../config";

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

    account_type: {
      type: String,
      default: "admin",
    },

    gender: String,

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
      default: ["admin", "user"],
    },
  },

  {
    timestamps: true,
    toObject: transformSchema(["verified_email", "password", "account_type"]),
    toJSON: transformSchema(["verified_email", "password", "account_type"]),
  }
);

// plugin
adminSchema.plugin(require("mongoose-autopopulate"));

// Indexing the doc for quick fetch
adminSchema.index({ admin_name: 1 }, { unique: true });

// virtuals
adminSchema.virtual("fullName").get(function () {
  return `${this.first_name} ${this.last_name}`;
});

// Schema pre-save middlewares
adminSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  this.password = await bcrypt.hash(this.password, 10);
});

// cascade-delete all documents associated with admin when a admin user deletes their account
adminSchema.post("findOneAndDelete", async function (doc) {
  await mongoose.model("Address").deleteMany({ belongsTo: doc._id });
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
      expiresIn: expiresAt || envs.jwtExpiration,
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
    email: this.contact.email,
    account_type: this.account_type,
  };

  const token = jwt.sign(data, envs.jwtSecret, {
    expiresIn: expiresAt.toString() || envs.jwtExpiration,
  });

  return { ...data, token };
};

adminSchema.methods.createEmailVerificationToken = function (length?: number) {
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

export const AdminAccount = mongoose.model<IAdmin, IAdminModel>(
  "Admin",
  adminSchema
);
