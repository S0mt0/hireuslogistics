import Joi from "joi";
import { joiPasswordExtendCore, type JoiPasswordExtend } from "joi-password";

import {
  business_category,
  ng_states,
  supported_countries,
} from "../../library";
import { AddressPayload } from "../../types";

const joiPassword = Joi.extend(joiPasswordExtendCore) as JoiPasswordExtend;

/**
 * Joi Validation Schema to validate User sign-up payload using the `validate` validation middleware
 */
export const UserSignUpPayloadValidationSchema = Joi.object({
  // required properties
  email: Joi.string().email({ minDomainSegments: 2 }).required(),
  firstName: Joi.string().trim().required(),
  lastName: Joi.string().trim().required(),
  stateOfResidence: Joi.string()
    .trim()
    .valid(...ng_states)
    .required(),
  phone: Joi.string().trim().min(10).max(15).required(),

  password: joiPassword
    .string()
    .min(6)
    .minOfSpecialCharacters(1)
    .minOfLowercase(1)
    .minOfUppercase(1)
    .minOfNumeric(1)
    .noWhiteSpaces()
    .onlyLatinCharacters()
    .doesNotInclude(["password", "Password"])
    .max(30)
    .required(),

  account_type: Joi.string().valid("personal", "vendor").default("personal"),
  business_name: Joi.when("account_type", {
    is: "vendor",
    then: Joi.string().trim().required(),
    otherwise: Joi.string().trim().allow("").optional(),
  }),

  business_category: Joi.when("account_type", {
    is: "vendor",
    then: Joi.string()
      .valid(...business_category)
      .required(),
    otherwise: Joi.string().optional(),
  }),

  other_category: Joi.when("business_category", {
    is: "others",
    then: Joi.string().trim().required(),
    otherwise: Joi.string().trim().allow("").optional(),
  }),

  termsOfService: Joi.boolean().valid(true).required(),

  // optional properties
  gender: Joi.string().trim().valid("male", "female").optional(),
})
  .unknown(true)
  .required();

/**
 * Joi Validation Schema to validate User Login payload using the `validate` validation middleware
 */
export const UserLoginDataValidationSchema = Joi.object({
  email: Joi.string().trim().required(),
  password: Joi.string().trim().required(),
});

/**
 * Joi Validation Schema to validate email verification payload using the `validate` validation middleware
 */
export const EmailVerificationDataValidationSchema = Joi.object({
  verification_code: Joi.string().trim().required(),
});

/**
 * Joi Validation Schema to validate reset-password request payload using the `validate` validation middleware
 */
export const EmailDataValidationSchema = Joi.object({
  email: Joi.string().email({ minDomainSegments: 2 }).required(),
});

/**
 * Joi Validation Schema to validate verify-reset-password request payload using the `validate` validation middleware
 */
export const VerifyPasswordRequestDataValidationSchema = Joi.object({
  password_reset_code: Joi.string().trim().required(),
});

/**
 * Joi Validation Schema to validate new-password payload using the `validate` validation middleware
 */
export const NewPasswordRequestDataValidationSchema = Joi.object({
  new_password: joiPassword
    .string()
    .min(6)
    .minOfSpecialCharacters(1)
    .minOfLowercase(1)
    .minOfUppercase(1)
    .minOfNumeric(1)
    .noWhiteSpaces()
    .onlyLatinCharacters()
    .doesNotInclude(["password", "Password"])
    .max(30)
    .required(),

  confirm_password: Joi.ref("new_password"),
}).with("new_password", "confirm_password");

/**
 * Joi Validation Schema to validate user Image File Upload payload using the `validate` validation middleware
 */
export const UserImageFileValidationSchema = Joi.object({
  avatar: Joi.object({
    fileName: Joi.string(),
    path: Joi.string().required(),
    contentType: Joi.string().valid("image/jpeg", "image/jpg", "image/png"),
    length: Joi.number().required(),
    bytes: Joi.array<number>(),
  }),
}).unknown(true);

/**
 * Joi Validation Schema to validate user Image File Upload payload using the `validate` validation middleware
 */
export const UserAddressValidationSchema = Joi.object<AddressPayload>({
  location: Joi.object({
    coordinates: Joi.array<number>().required(),
  }).required(),
  country: Joi.string()
    .valid(...supported_countries)
    .required(),
  state: Joi.string()
    .valid(...ng_states)
    .required(),
  label: Joi.string().trim(),
  latitude: Joi.number().required(),
  longitude: Joi.number().required(),
}).unknown(true);
