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
exports.CompanyAccount = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const validator_1 = require("validator");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const library_1 = require("../../../../library");
const config_1 = require("../../../../config");
const companySchema = new mongoose_1.default.Schema({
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
            validate: [validator_1.isEmail, "`{VALUE}` is not a valid email!"],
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
    suspendedAt: Date,
    unsuspendAt: Date,
    company_id: {
        type: String,
        default: (0, library_1.generateId)(6),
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
        default: "https://res.cloudinary.com/doszbexiw/image/upload/v1720384759/company_logo_j3rab6.jpg",
    },
}, {
    timestamps: true,
    toObject: (0, library_1.transformSchema)([
        "verified_email",
        "terms_of_service",
        "password",
        "defaultCount",
        "suspendedAt",
        "unsuspendAt",
    ]),
    toJSON: (0, library_1.transformSchema)([
        "verified_email",
        "terms_of_service",
        "password",
        "defaultCount",
        "suspendedAt",
        "unsuspendAt",
    ]),
});
// Indexing the doc for quick fetch
companySchema.index({ company_id: 1 }, { unique: true });
// Schema pre-save middlewares
companySchema.pre("save", function (next) {
    return __awaiter(this, void 0, void 0, function* () {
        if (!this.isModified("password"))
            return next();
        this.password = yield bcryptjs_1.default.hash(this.password, 10);
    });
});
// cascade-delete all documents associated with company when a company user deletes their account
companySchema.post("findOneAndDelete", function (doc) {
    return __awaiter(this, void 0, void 0, function* () {
        yield mongoose_1.default.model("Rider").deleteMany({ company: doc._id });
    });
});
// Schema statics
companySchema.statics.findByEmail = function (email) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield this.findOne({ "contact.email": email });
    });
};
companySchema.statics.findByCompanyName = function (name) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield this.findOne({ company_name: name });
    });
};
companySchema.statics.findAllByStatus = function (status) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield this.find({ status });
    });
};
// Schema methods
companySchema.methods.verifyPassword = function (password) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield bcryptjs_1.default.compare(password, this.password);
    });
};
companySchema.methods.createAccessToken = function (expiresAt) {
    return jsonwebtoken_1.default.sign({ userId: this._id, account_type: this.account_type, roles: this.roles }, config_1.envs.jwtSecret, {
        expiresIn: `${expiresAt || config_1.timeIn.days[3]}`,
    });
};
companySchema.methods.createResetPasswordToken = function (length, exp) {
    const { code, expiresAt } = (0, library_1.getRandomNumbers)(length, exp);
    const data = {
        code,
        expiresAt,
        email: this.contact.email,
        account_type: this.account_type,
    };
    const token = jsonwebtoken_1.default.sign(data, config_1.envs.jwtSecret, {
        expiresIn: `${expiresAt || config_1.timeIn.minutes[15]}`,
    });
    return Object.assign(Object.assign({}, data), { token });
};
companySchema.methods.createEmailVerificationToken = function (length, exp) {
    const { code } = (0, library_1.getRandomNumbers)(length);
    const data = {
        code,
        email: this.contact.email,
        account_type: this.account_type,
    };
    const token = jsonwebtoken_1.default.sign(data, config_1.envs.jwtSecret, {
        expiresIn: `${exp || config_1.timeIn.hours[1]}`,
    });
    return Object.assign(Object.assign({}, data), { token });
};
exports.CompanyAccount = mongoose_1.default.model("Company", companySchema);
//# sourceMappingURL=index.js.map