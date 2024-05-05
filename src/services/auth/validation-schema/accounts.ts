import Joi from "joi";
import { joiPasswordExtendCore, type JoiPasswordExtend } from "joi-password";

import {
  business_category,
  ng_states,
  supported_countries,
} from "../../../library";
import { accounts, accountsList } from "../../../config";

const joiPassword = Joi.extend(joiPasswordExtendCore) as JoiPasswordExtend;

/*=======================================SIGNUP SCHEMA STARTS HERE=======================================*/
/** Joi Validation Schema for signup data */
export const SignUpDataSchema = Joi.object({
  account_type: Joi.string()
    .trim()
    .valid(...accountsList)
    .rule({
      message:
        "'account_type' must be either of 'admin','personal', 'vendor', or 'company'",
    })
    .required()
    .rule({ message: "'account_type' is required" }),

  first_name: Joi.string().when("account_type", {
    is: Joi.string().valid(accounts.PERSONAL, accounts.VENDOR, accounts.ADMIN),
    then: Joi.required().rule({ message: "'first_name' is required" }),

    otherwise: Joi.optional(),
  }),

  last_name: Joi.string().when("account_type", {
    is: Joi.string().valid(accounts.PERSONAL, accounts.VENDOR, accounts.ADMIN),
    then: Joi.required().rule({ message: "'last_name' is required" }),

    otherwise: Joi.optional(),
  }),

  email: Joi.string()
    .email({ minDomainSegments: 2 })
    .when("account_type", {
      is: Joi.string().valid(
        accounts.PERSONAL,
        accounts.VENDOR,
        accounts.ADMIN
      ),
      then: Joi.required().rule({ message: "'email' is required" }),

      otherwise: Joi.optional(),
    }),

  phone: Joi.array()
    .items(Joi.string().trim().min(10).max(15))
    .when("account_type", {
      is: Joi.string().valid(
        accounts.PERSONAL,
        accounts.VENDOR,
        accounts.ADMIN
      ),
      then: Joi.required().rule({
        message: "At least one phone number is required",
      }),

      otherwise: Joi.optional(),
    }),

  password: joiPassword
    .string()
    .min(6)
    .minOfSpecialCharacters(1)
    .minOfLowercase(1)
    .minOfUppercase(1)
    .minOfNumeric(1)
    .noWhiteSpaces()
    .onlyLatinCharacters()
    .max(30)
    .required()
    .rule({ message: "'password' is required" }),

  business_name: Joi.string().when("account_type", {
    is: accounts.VENDOR,
    then: Joi.required().rule({ message: "'business_name' is required" }),

    otherwise: Joi.optional(),
  }),

  business_category: Joi.string()
    .trim()
    .valid(...business_category)
    .when("account_type", {
      is: accounts.VENDOR,
      then: Joi.required().rule({ message: "'business_category' is required" }),

      otherwise: Joi.optional(),
    }),

  other_category: Joi.string().when("business_category", {
    is: "others",
    then: Joi.required(),

    otherwise: Joi.optional(),
  }),

  company_name: Joi.string().when("account_type", {
    is: accounts.COMPANY,
    then: Joi.required().rule({ message: "'company_name' is required" }),

    otherwise: Joi.optional(),
  }),

  contact: Joi.object({
    email: Joi.string()
      .email({ minDomainSegments: 2 })
      .required()
      .rule({ message: "'email' is required" }),

    phone: Joi.array()
      .items(Joi.string().trim().min(10).max(15))
      .required()
      .rule({ message: "At least one phone number is required" }),

    address: Joi.object({
      country: Joi.string()
        .required()
        .rule({ message: "'country' is required" }),

      city: Joi.string().required().rule({ message: "'city' is required" }),

      postal_code: Joi.string()
        .required()
        .rule({ message: "'postal_code' is required" }),

      name: Joi.string(),
    }),
  }).when("account_type", {
    is: accounts.COMPANY,
    then: Joi.required().rule({ message: "'contact' is required" }),

    otherwise: Joi.optional(),
  }),

  terms_of_service: Joi.boolean()
    .valid(true)
    .when("account_type", {
      is: { not: accounts.ADMIN },
      then: Joi.required().rule({ message: "'contact' is required" }),

      otherwise: Joi.optional(),
    }),

  // optional properties
  gender: Joi.string().trim().valid("male", "female").optional(),
  referrer: Joi.string().trim().optional(),
}).required();
/*=======================================SIGNUP SCHEMA ENDS HERE=======================================*/

/** Joi Validation Schema for email verification data */
export const VerifyEmailDataSchema = Joi.object({
  verification_code: Joi.string().trim().required(),
});

/** Joi Validation Schema for login data */
export const LoginDataSchema = Joi.object({
  email: Joi.string().trim().required(),
  password: Joi.string().trim().required(),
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
export const UserAddressDataSchema = Joi.object({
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
