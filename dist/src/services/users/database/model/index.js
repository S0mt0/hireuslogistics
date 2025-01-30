"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.User = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const validator_1 = require("validator");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const library_1 = require("../../../../library");
const config_1 = require("../../../../config");
const AddressSchema = new mongoose_1.default.Schema({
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
                return [this.longitude, this.latitude];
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
}, {
    _id: false,
    toObject: (0, library_1.transformSchema)(["location"]),
    toJSON: (0, library_1.transformSchema)(["location"]),
});
AddressSchema.pre("save", function () {
    if (this.isModified(["longitude", "latitude"])) {
        this.location.coordinates = [this.longitude, this.latitude];
    }
});
const userSchema = new mongoose_1.default.Schema({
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
        validate: [validator_1.isEmail, "`{VALUE}` is not a valid email!"],
    },
    referrer_code: {
        type: String,
        // unique: true,
        default: (0, library_1.generateId)(8),
    },
    suspendedAt: Date,
    unsuspendAt: Date,
    phone: [String],
    avatarUrl: {
        type: String,
        default: () => `https://api.dicebear.com/6.x/${config_1.PROFILE_IMGS_COLLECTIONS_LIST[Math.floor(Math.random() * (config_1.PROFILE_IMGS_COLLECTIONS_LIST === null || config_1.PROFILE_IMGS_COLLECTIONS_LIST === void 0 ? void 0 : config_1.PROFILE_IMGS_COLLECTIONS_LIST.length))]}/svg?seed=${config_1.PROFILE_IMGS_NAME_LIST[Math.floor(Math.random() * (config_1.PROFILE_IMGS_NAME_LIST === null || config_1.PROFILE_IMGS_NAME_LIST === void 0 ? void 0 : config_1.PROFILE_IMGS_NAME_LIST.length))]}`,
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
            values: library_1.business_category,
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
            type: mongoose_1.default.Schema.Types.ObjectId,
            ref: "Product",
            autopopulate: function () {
                if ((0, library_1.isModelRegistered)("Product")) {
                    return { select: "name description coverPhotoUrl" };
                }
                else {
                    return false;
                }
            },
        },
    ],
    bio: { type: String, trim: true, minlength: 5, maxlength: 400 },
    refresh_token: String,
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
}, {
    timestamps: true,
    toObject: (0, library_1.transformSchema)([
        "verified_email",
        "password",
        "terms_of_service",
        "refresh_token",
        "defaultCount",
        "suspendedAt",
        "unsuspendAt",
    ]),
    toJSON: (0, library_1.transformSchema)([
        "verified_email",
        "password",
        "terms_of_service",
        "refresh_token",
        "defaultCount",
        "suspendedAt",
        "unsuspendAt",
    ]),
});
// plugin
userSchema.plugin(require("mongoose-autopopulate"));
// Indexing the doc for quick fetch
userSchema.index({ email: 1 }, { unique: true });
// virtuals
userSchema.virtual("fullName").get(function () {
    return `${this.first_name} ${this.last_name}`;
});
// Schema pre-save middlewares
userSchema.pre("save", function (next) {
    return __awaiter(this, void 0, void 0, function* () {
        if (!this.isModified("password"))
            return next();
        this.password = yield bcryptjs_1.default.hash(this.password, 10);
    });
});
// Middleware to update subscription status after finding documents
const updateSubscriptionStatus = function (doc) {
    return __awaiter(this, void 0, void 0, function* () {
        if (doc) {
            yield doc._updateSubscriptionStatus();
        }
    });
};
userSchema.post("findOne", updateSubscriptionStatus);
userSchema.post("find", function (docs) {
    docs.forEach(updateSubscriptionStatus);
});
userSchema.post("save", function (doc) {
    return __awaiter(this, void 0, void 0, function* () {
        yield updateSubscriptionStatus(doc);
    });
});
// Schema statics
userSchema.statics.findByEmail = function (email) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield this.findOne({ email });
    });
};
userSchema.statics.findByAllByReferrer = function (referrer) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield this.find({ referrer });
    });
};
// Schema methods
userSchema.methods.verifyPassword = function (password) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield bcryptjs_1.default.compare(password, this.password);
    });
};
userSchema.methods.createAccessToken = function (expiresAt) {
    return jsonwebtoken_1.default.sign({ userId: this._id, roles: this.roles, account_type: this.account_type }, config_1.envs.jwtSecret, {
        expiresIn: `${expiresAt || config_1.timeIn.days[3]}`,
    });
};
userSchema.methods.createResetPasswordToken = function (length, exp) {
    const { code } = (0, library_1.getRandomNumbers)(length);
    const data = {
        code,
        email: this.email,
        account_type: this.account_type,
    };
    const token = jsonwebtoken_1.default.sign(data, config_1.envs.jwtSecret, {
        expiresIn: `${exp || config_1.timeIn.minutes[15]}`,
    });
    return Object.assign(Object.assign({}, data), { token });
};
userSchema.methods.createEmailVerificationToken = function (length, exp) {
    const { code } = (0, library_1.getRandomNumbers)(length);
    const data = {
        code,
        email: this.email,
        account_type: this.account_type,
    };
    const token = jsonwebtoken_1.default.sign(data, config_1.envs.jwtSecret, {
        expiresIn: `${exp || config_1.timeIn.hours[1]}`,
    });
    return Object.assign(Object.assign({}, data), { token });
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
exports.User = mongoose_1.default.model("User", userSchema);
//# sourceMappingURL=index.js.map