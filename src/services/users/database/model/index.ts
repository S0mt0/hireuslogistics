// import { generateId } from './../../../../library/utils/toolkit/index';
import mongoose from "mongoose";
import { isDate, isEmail } from "validator";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { IUser, IUserMethods, IUserModel } from "../../database/interface";

import {
  business_category,
  generateId,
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
      unique: true,
      default: () => generateId(8)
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

const userSchema = new mongoose.Schema<IUser, IUserModel, Virtuals>(
  {
    googleId: { type: String, unique: true },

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

    referrer_code: {
      type: String,
      // unique: true,
      default: () => generateId(8),
    },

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
      enum: ["admin", "personal", "vendor", "agent"],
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

    addresses: [AddressSchema],

    promoCode: String,

    products: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        autopopulate: function () {
          if (isModelRegistered("Product")) {
            return { select: "name description coverPhotoUrl" };
          } else {
            return false;
          }
        },
      },
    ],

    bio: { type: String, trim: true, minlength: 5, maxlength: 400 },

    refresh_token: String,

    notification_count: { type: Number, default: 0 },

    subscription: {
      subscriptionId: String,

      plan: {
        type: String,
        enum: ["monthly", "annual"],
      },

      subscribedAt: { type: Date, default: null },

      expiresAt: { type: Date, default: null },

      active: { type: Boolean, default: false },

      discount: String,
    },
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

// Middleware to update subscription status after finding documents
const updateSubscriptionStatus = async function (doc: IUser & IUserMethods) {
  if (doc) {
    await doc._updateSubscriptionStatus();
  }
};

userSchema.post("findOne", updateSubscriptionStatus);
userSchema.post("find", function (docs) {
  docs.forEach(updateSubscriptionStatus);
});
userSchema.post("save", async function (doc) {
  await updateSubscriptionStatus(doc as any);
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

// Method to update subscription status
userSchema.methods._updateSubscriptionStatus = function () {
  if (this.subscription && this.subscription.expiresAt) {
    const currentDate = new Date();
    if (currentDate >= this.subscription.expiresAt) {
      this.subscription = null;
    }
  }
};

export const User = mongoose.model<IUser, IUserModel>("User", userSchema);


