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
exports.Rider = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const validator_1 = require("validator");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const library_1 = require("../../../../library");
const config_1 = require("../../../../config");
const AddressSchema = new mongoose_1.default.Schema({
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
const riderSchema = new mongoose_1.default.Schema({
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
        validate: [validator_1.isEmail, "`{VALUE}` is not a valid email"],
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
        default: "https://media.istockphoto.com/id/1367110430/photo/delivery-man-backpack-using-motorcycles-copy-space-for-text.jpg?s=612x612&w=0&k=20&c=MFCH3i8p1UixPJq_LxUqnSi2bUdlPiqbZXuym92b8tI=",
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
            type: { type: String, required: true, enum: library_1.identityTypes },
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
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "Company",
        autopopulate: {
            select: "company_name contact.email",
        },
    },
    defaultCount: {
        type: Number,
        default: 0,
        max: 3,
    },
    suspendedAt: {
        type: Date,
        validate: [validator_1.isDate, "Invalid Date"],
    },
    unsuspendAt: {
        type: Date,
        validate: [validator_1.isDate, "Invalid Date"],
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
    referrer: String,
    rider_id: {
        type: String,
        default: (0, library_1.generateId)(6),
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
}, {
    timestamps: true,
    toObject: (0, library_1.transformSchema)([
        "verified_email",
        "password",
        "account_type",
        "defaultCount",
        "suspendedAt",
        "unsuspendAt",
        "last_notified",
        "notification_count",
    ]),
    toJSON: (0, library_1.transformSchema)([
        "verified_email",
        "password",
        "account_type",
        "defaultCount",
        "suspendedAt",
        "unsuspendAt",
        "last_notified",
        "notification_count",
    ]),
});
// plugin
riderSchema.plugin(require("mongoose-autopopulate"));
riderSchema.index({ "address.location": "2dsphere", presence: 1 });
// virtuals
riderSchema.virtual("fullName").get(function () {
    return `${this.first_name} ${this.last_name}`;
});
// Schema pre-save middlewares
riderSchema.pre("save", function (next) {
    return __awaiter(this, void 0, void 0, function* () {
        if (!this.isModified("password"))
            return next();
        this.password = yield bcryptjs_1.default.hash(this.password, 10);
    });
});
// Schema statics
riderSchema.statics.findByEmail = function (email) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield this.findOne({ email });
    });
};
riderSchema.statics.findAllByStatus = function (status) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield this.find({ status });
    });
};
// Schema methods
riderSchema.methods.verifyPassword = function (password) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield bcryptjs_1.default.compare(password, this.password);
    });
};
riderSchema.methods.createAccessToken = function (expiresAt) {
    return jsonwebtoken_1.default.sign({ userId: this._id, roles: this.roles, account_type: this.account_type }, config_1.envs.jwtSecret, {
        expiresIn: `${expiresAt || config_1.timeIn.days[3]}`,
    });
};
riderSchema.methods.createResetPasswordToken = function (length, exp) {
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
riderSchema.methods.createEmailVerificationToken = function (length, exp) {
    const { code } = (0, library_1.getRandomNumbers)(length, exp);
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
exports.Rider = mongoose_1.default.model("Rider", riderSchema);
//# sourceMappingURL=index.js.map