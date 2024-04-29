import Joi from "joi";
import { joiPasswordExtendCore, type JoiPasswordExtend } from "joi-password";

import {
  business_category,
  ng_states,
  supported_countries,
} from "../../library";
import {
  AddressPayload,
  EmailVerify,
  SignUpPayload,
  UserLogin,
} from "../../types";

const joiPassword = Joi.extend(joiPasswordExtendCore) as JoiPasswordExtend;

/** Joi Validation Schema for signup data */
export const SignUpDataSchema = Joi.object<SignUpPayload>({
  // required properties
  email: Joi.string().email({ minDomainSegments: 2 }).required(),
  first_name: Joi.string().trim().required(),
  last_name: Joi.string().trim().required(),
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

  terms_of_service: Joi.boolean().valid(true).required(),

  // optional properties
  gender: Joi.string().trim().valid("male", "female").optional(),
  referrer: Joi.string().trim().optional(),
}).required();

/** Joi Validation Schema for login data */
export const LoginDataSchema = Joi.object<UserLogin>({
  email: Joi.string().trim().required(),
  password: Joi.string().trim().required(),
});

/** Joi Validation Schema for email verification data */
export const VerifyEmailDataSchema = Joi.object<EmailVerify>({
  verification_code: Joi.string().trim().required(),
});

/** Joi Validation Schema for email data */
export const EmailDataSchema = Joi.object({
  email: Joi.string().email({ minDomainSegments: 2 }).required(),
});

/** Joi Validation Schema for reset password code */
export const PasswordResetDataSchema = Joi.object({
  password_reset_code: Joi.string().trim().required(),
});

/** Joi Validation Schema for new password reset */
export const NewPasswordResetDataSchema = Joi.object({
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

/** Joi Validation Schema to create a new or update a user's address */
export const UserAddressDataSchema = Joi.object<AddressPayload>({
  location: Joi.object({
    coordinates: Joi.array<number>().required(),
  })
    .unknown(true)
    .required(),
  country: Joi.string()
    .valid(...supported_countries)
    .required(),
  state: Joi.string()
    .valid(...ng_states)
    .required(),
  label: Joi.string().trim(),
  latitude: Joi.number().required(),
  longitude: Joi.number().required(),
}).required();
