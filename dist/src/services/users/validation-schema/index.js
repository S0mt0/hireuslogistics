"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserAddressUpdateSchema = exports.UserAddressSchema = exports.ProfileAvatarSchema = exports.ProfileUpdateDataSchema = exports.UpdatePasswordSchema = void 0;
const joi_1 = __importDefault(require("joi"));
const joi_password_1 = require("joi-password");
const joiPassword = joi_1.default.extend(joi_password_1.joiPasswordExtendCore);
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
    phone: joi_1.default.array().items(joi_1.default.string().trim().min(10).max(15)),
    business_name: joi_1.default.string(),
    business_category: joi_1.default.string().trim(),
    other_category: joi_1.default.string().when("business_category", {
        is: "others",
        then: joi_1.default.required(),
    }),
    state_of_residence: joi_1.default.string(),
    bio: joi_1.default.string().min(5).max(400),
    gender: joi_1.default.string().trim().valid("male", "female"),
    referrer: joi_1.default.string(),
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
/** Joi Validation Schema to create a new */
exports.UserAddressSchema = joi_1.default.object({
    country: joi_1.default.string().required(),
    state: joi_1.default.string().required(),
    address_text: joi_1.default.string().trim().required(),
    latitude: joi_1.default.number().required(),
    longitude: joi_1.default.number().required(),
}).required();
/** Joi Validation Schema update a user's address */
exports.UserAddressUpdateSchema = joi_1.default.object({
    country: joi_1.default.string(),
    state: joi_1.default.string(),
    address_text: joi_1.default.string().trim(),
    latitude: joi_1.default.number(),
    longitude: joi_1.default.number(),
}).required();
//# sourceMappingURL=index.js.map