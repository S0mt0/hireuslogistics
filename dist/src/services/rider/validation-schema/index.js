"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentCallbackSchema = exports.ShipmentStatusSchema = exports.ReportRiderDataSchema = exports.UserAddressSchema = exports.NewPasswordSchema = exports.ResetPasswordSchema = exports.ProfileAvatarSchema = exports.ProfileUpdateDataSchema = exports.UpdatePasswordSchema = exports.EmailDataSchema = exports.LoginDataSchema = exports.VerifyEmailDataSchema = exports.SignUpDataSchema = void 0;
const joi_1 = __importDefault(require("joi"));
const joi_password_1 = require("joi-password");
const joiPassword = joi_1.default.extend(joi_password_1.joiPasswordExtendCore);
/*=======================================SIGNUP SCHEMA STARTS HERE=======================================*/
/** Joi Validation Schema for signup data */
exports.SignUpDataSchema = joi_1.default.object({
    first_name: joi_1.default.string().required(),
    last_name: joi_1.default.string().required(),
    phone: joi_1.default.string().min(10).max(15).required(),
    email: joi_1.default.string().email({ minDomainSegments: 2 }).required(),
    plate_number: joi_1.default.string().required(),
    bike_brand: joi_1.default.string().required(),
    guarantor: joi_1.default.object({
        name: joi_1.default.string().required(),
        phone: joi_1.default.string().min(10).max(15).required(),
        address_text: joi_1.default.string(),
    }).required(),
}).required();
/*=======================================SIGNUP SCHEMA ENDS HERE=======================================*/
/** Joi Validation Schema for email verification data */
exports.VerifyEmailDataSchema = joi_1.default.object({
    verification_code: joi_1.default.string().trim().required(),
});
/** Joi Validation Schema for login data */
exports.LoginDataSchema = joi_1.default.object({
    login: joi_1.default.string().trim().required(),
    password: joi_1.default.string().trim().required(),
});
/** Joi Validation Schema for email data */
exports.EmailDataSchema = joi_1.default.object({
    email: joi_1.default.string().email({ minDomainSegments: 2 }).required(),
});
/** Joi Validation Schema for new password reset */
exports.UpdatePasswordSchema = joi_1.default.object({
    old_password: joi_1.default.string().required(),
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
/** Joi Validation Schema for profile update data */
exports.ProfileUpdateDataSchema = joi_1.default.object({
    first_name: joi_1.default.string(),
    last_name: joi_1.default.string(),
    email: joi_1.default.string().email({ minDomainSegments: 2 }),
    phone: joi_1.default.string().trim().min(10).max(15),
    plate_number: joi_1.default.string(),
    bike_brand: joi_1.default.string(),
    avatarUrl: joi_1.default.string(),
    bio: joi_1.default.string().min(5).max(400),
    gender: joi_1.default.string().trim().valid("male", "female"),
    username: joi_1.default.string(),
    presence: joi_1.default.string().valid("offline", "online"),
    guarantor: joi_1.default.object({
        name: joi_1.default.string(),
        phone: joi_1.default.string().min(10).max(15),
        address_text: joi_1.default.string(),
    }),
})
    .required()
    .unknown(true);
exports.ProfileAvatarSchema = joi_1.default.object({
    avatar: joi_1.default.object({
        filename: joi_1.default.string(),
        fieldName: joi_1.default.string(),
        originalFilename: joi_1.default.string(),
        path: joi_1.default.string().required(),
        headers: joi_1.default.object({
            "content-disposition": joi_1.default.string(),
            "content-type": joi_1.default.string().valid("image/jpeg", "image/jpg", "image/gif", "image/png"),
        }),
        size: joi_1.default.number().max(5000000), // Max of 5 megabytes(MB) per profile image
        name: joi_1.default.string().required(),
        type: joi_1.default.string()
            .valid("image/jpeg", "image/jpg", "image/gif", "image/png")
            .required(),
        bytes: joi_1.default.number(),
    }).unknown(true),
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
/** Joi Validation Schema to create a new or update a user's address */
exports.UserAddressSchema = joi_1.default.object({
    country: joi_1.default.string().required(),
    state: joi_1.default.string().required(),
    address_text: joi_1.default.string().trim().required(),
    latitude: joi_1.default.number().required(),
    longitude: joi_1.default.number().required(),
}).required();
/** Joi Validation Schema for a report data */
exports.ReportRiderDataSchema = joi_1.default.object({
    message: joi_1.default.string().trim().min(10).required(),
    riderId: joi_1.default.string().required(),
}).required();
/** Joi Validation Schema for a report data */
exports.ShipmentStatusSchema = joi_1.default.object({
    status: joi_1.default.string().trim().valid("ongoing", "delivered").required(),
}).required();
exports.PaymentCallbackSchema = joi_1.default.object({
    status: joi_1.default.string().required(),
    tx_ref: joi_1.default.string().required(),
    transaction_id: joi_1.default.string().required(),
});
//# sourceMappingURL=index.js.map