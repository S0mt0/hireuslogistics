"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NewPasswordSchema = exports.ResetPasswordSchema = exports.EmailDataSchema = exports.LoginDataSchema = exports.VerifyEmailDataSchema = exports.SignUpDataSchema = void 0;
const joi_1 = __importDefault(require("joi"));
const joi_password_1 = require("joi-password");
const library_1 = require("../../../library");
const config_1 = require("../../../config");
const joiPassword = joi_1.default.extend(joi_password_1.joiPasswordExtendCore);
/*=======================================SIGNUP SCHEMA STARTS HERE=======================================*/
/** Joi Validation Schema for signup data */
exports.SignUpDataSchema = joi_1.default.object({
    account_type: joi_1.default.string()
        .trim()
        .valid(...config_1.accountsList)
        .required(),
    first_name: joi_1.default.string().when(config_1.account_type, {
        is: joi_1.default.string().valid(config_1.accounts.PERSONAL, config_1.accounts.VENDOR, config_1.accounts.ADMIN),
        then: joi_1.default.required(),
    }),
    last_name: joi_1.default.string().when(config_1.account_type, {
        is: joi_1.default.string().valid(config_1.accounts.PERSONAL, config_1.accounts.VENDOR, config_1.accounts.ADMIN),
        then: joi_1.default.required(),
    }),
    promoCode: joi_1.default.string(),
    email: joi_1.default.string()
        .email({ minDomainSegments: 2 })
        .when(config_1.account_type, {
        is: joi_1.default.string().valid(config_1.accounts.PERSONAL, config_1.accounts.VENDOR, config_1.accounts.ADMIN),
        then: joi_1.default.required(),
    }),
    phone: joi_1.default.alternatives().conditional(config_1.account_type, {
        is: joi_1.default.string().valid(config_1.accounts.RIDER),
        then: joi_1.default.string().trim().min(10).max(15).required(),
        otherwise: joi_1.default.array()
            .items(joi_1.default.string().trim().min(10).max(15))
            .when(config_1.account_type, {
            is: joi_1.default.string().valid(config_1.accounts.PERSONAL, config_1.accounts.VENDOR, config_1.accounts.ADMIN),
            then: joi_1.default.required(),
        }),
    }),
    password: joi_1.default.alternatives().conditional(config_1.account_type, {
        is: joi_1.default.string().valid(config_1.accounts.RIDER),
        then: joi_1.default.forbidden(), // Password is forbidden for 'rider'
        otherwise: joiPassword
            .string()
            .min(6)
            .minOfSpecialCharacters(1)
            .minOfLowercase(1)
            .minOfUppercase(1)
            .minOfNumeric(1)
            .noWhiteSpaces()
            .onlyLatinCharacters()
            .max(30)
            .required(),
    }),
    business_name: joi_1.default.string().when(config_1.account_type, {
        is: config_1.accounts.VENDOR,
        then: joi_1.default.required(),
    }),
    business_category: joi_1.default.string()
        .trim()
        .valid(...library_1.business_category)
        .when(config_1.account_type, {
        is: config_1.accounts.VENDOR,
        then: joi_1.default.required(),
    }),
    other_category: joi_1.default.string().when("business_category", {
        is: "others",
        then: joi_1.default.required(),
    }),
    company_name: joi_1.default.string().min(4).when(config_1.account_type, {
        is: config_1.accounts.COMPANY,
        then: joi_1.default.required(),
    }),
    contact: joi_1.default.object({
        email: joi_1.default.string().email({ minDomainSegments: 2 }).required(),
        phone: joi_1.default.array().items(joi_1.default.string().trim().min(10).max(15)).required(),
        address: joi_1.default.object({
            country: joi_1.default.string().required(),
            city: joi_1.default.string().required(),
            postal_code: joi_1.default.string().required(),
            state: joi_1.default.string().required(),
            address_text: joi_1.default.string().required(),
        }).required(),
    }).when(config_1.account_type, {
        is: config_1.accounts.COMPANY,
        then: joi_1.default.required(),
    }),
    state_of_residence: joi_1.default.string().when(config_1.account_type, {
        is: joi_1.default.string().valid(config_1.accounts.PERSONAL, config_1.accounts.VENDOR, config_1.accounts.RIDER),
        then: joi_1.default.required(),
    }),
    plate_number: joi_1.default.string().when(config_1.account_type, {
        is: config_1.accounts.RIDER,
        then: joi_1.default.required(),
    }),
    bike_brand: joi_1.default.string().when(config_1.account_type, {
        is: config_1.accounts.RIDER,
        then: joi_1.default.required(),
    }),
    guarantor: joi_1.default.object({
        name: joi_1.default.string().required(),
        phone: joi_1.default.string().min(10).max(15).required(),
        address_text: joi_1.default.string().required(),
    }).when(config_1.account_type, {
        is: config_1.accounts.RIDER,
        then: joi_1.default.required(),
    }),
    terms_of_service: joi_1.default.boolean()
        .valid(true)
        .when(config_1.account_type, {
        is: joi_1.default.string().valid(config_1.accounts.PERSONAL, config_1.accounts.VENDOR, config_1.accounts.COMPANY),
        then: joi_1.default.required(),
    }),
    // optional properties
    gender: joi_1.default.string().trim().valid("male", "female"),
    referrer: joi_1.default.string().trim(),
}).required();
/*=======================================SIGNUP SCHEMA ENDS HERE=======================================*/
/** Joi Validation Schema for email verification data */
exports.VerifyEmailDataSchema = joi_1.default.object({
    verification_code: joi_1.default.string().trim().required(),
});
/** Joi Validation Schema for login data */
exports.LoginDataSchema = joi_1.default.object({
    account_type: joi_1.default.string()
        .trim()
        .valid(...config_1.accountsList)
        .required(),
    email: joi_1.default.string().trim().required(),
    password: joi_1.default.string().trim().required(),
});
/** Joi Validation Schema for email data */
exports.EmailDataSchema = joi_1.default.object({
    account_type: joi_1.default.string()
        .trim()
        .valid(...config_1.accountsList)
        .required(),
    email: joi_1.default.string().email({ minDomainSegments: 2 }).required(),
});
/** Joi Validation Schema for reset password code */
exports.ResetPasswordSchema = joi_1.default.object({
    password_reset_code: joi_1.default.string().trim().required(),
});
/** Joi Validation Schema for new password after reset */
exports.NewPasswordSchema = joi_1.default.object({
    new_password: joiPassword
        .string()
        .min(6)
        .minOfSpecialCharacters(1)
        .minOfLowercase(1)
        .minOfUppercase(1)
        .minOfNumeric(1)
        .noWhiteSpaces()
        .onlyLatinCharacters()
        .max(30)
        .required(),
    confirm_password: joi_1.default.ref("new_password"),
}).with("new_password", "confirm_password");
//# sourceMappingURL=index.js.map