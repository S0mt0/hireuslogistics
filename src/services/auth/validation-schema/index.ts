import Joi from "joi";
import { joiPasswordExtendCore, type JoiPasswordExtend } from "joi-password";

import { business_category } from "../../../library";
import { account_type, accounts, accountsList } from "../../../config";

const joiPassword = Joi.extend(joiPasswordExtendCore) as JoiPasswordExtend;

/*=======================================SIGNUP SCHEMA STARTS HERE=======================================*/
/** Joi Validation Schema for signup data */
export const SignUpDataSchema = Joi.object({
  account_type: Joi.string()
    .trim()
    .valid(...accountsList)
    .required(),

  first_name: Joi.string().when(account_type, {
    is: Joi.string().valid(accounts.PERSONAL, accounts.VENDOR, accounts.ADMIN),
    then: Joi.required(),
  }),

  last_name: Joi.string().when(account_type, {
    is: Joi.string().valid(accounts.PERSONAL, accounts.VENDOR, accounts.ADMIN),
    then: Joi.required(),
  }),

  email: Joi.string()
    .email({ minDomainSegments: 2 })
    .when(account_type, {
      is: Joi.string().valid(
        accounts.PERSONAL,
        accounts.VENDOR,
        accounts.ADMIN
      ),
      then: Joi.required(),
    }),

  phone: Joi.array()
    .items(Joi.string().trim().min(10).max(15))
    .when(account_type, {
      is: Joi.string().valid(
        accounts.PERSONAL,
        accounts.VENDOR,
        accounts.ADMIN
      ),
      then: Joi.required(),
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
    .required(),

  business_name: Joi.string().when(account_type, {
    is: accounts.VENDOR,
    then: Joi.required(),
  }),

  business_category: Joi.string()
    .trim()
    .valid(...business_category)
    .when(account_type, {
      is: accounts.VENDOR,
      then: Joi.required(),
    }),

  other_category: Joi.string().when("business_category", {
    is: "others",
    then: Joi.required(),
  }),

  company_name: Joi.string().min(4).when(account_type, {
    is: accounts.COMPANY,
    then: Joi.required(),
  }),

  contact: Joi.object({
    email: Joi.string().email({ minDomainSegments: 2 }).required(),
    phone: Joi.array().items(Joi.string().trim().min(10).max(15)).required(),

    address: Joi.object({
      country: Joi.string().required(),
      city: Joi.string().required(),

      postal_code: Joi.string().required(),
      state: Joi.string().required(),
      address_text: Joi.string().required(),
    }).required(),
  }).when(account_type, {
    is: accounts.COMPANY,
    then: Joi.required(),
  }),

  state_of_residence: Joi.string().when(account_type, {
    is: Joi.string().valid(accounts.PERSONAL, accounts.VENDOR),
    then: Joi.required(),
  }),

  terms_of_service: Joi.boolean()
    .valid(true)
    .when(account_type, {
      is: Joi.string().valid(
        accounts.PERSONAL,
        accounts.VENDOR,
        accounts.COMPANY
      ),
      then: Joi.required(),
    }),

  // optional properties
  gender: Joi.string().trim().valid("male", "female"),
  referrer: Joi.string().trim(),
}).required();
/*=======================================SIGNUP SCHEMA ENDS HERE=======================================*/

/** Joi Validation Schema for email verification data */
export const VerifyEmailDataSchema = Joi.object({
  verification_code: Joi.string().trim().required(),
});

/** Joi Validation Schema for login data */
export const LoginDataSchema = Joi.object({
  account_type: Joi.string()
    .trim()
    .valid(...accountsList)
    .required(),
  email: Joi.string().trim().required(),
  password: Joi.string().trim().required(),
});

/** Joi Validation Schema for email data */
export const EmailDataSchema = Joi.object({
  account_type: Joi.string()
    .trim()
    .valid(...accountsList)
    .required(),
  email: Joi.string().email({ minDomainSegments: 2 }).required(),
});

/** Joi Validation Schema for reset password code */
export const ResetPasswordSchema = Joi.object({
  password_reset_code: Joi.string().trim().required(),
});

/** Joi Validation Schema for new password after reset */
export const NewPasswordSchema = Joi.object({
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

  confirm_password: Joi.ref("new_password"),
}).with("new_password", "confirm_password");

/** Joi Validation Schema for new password reset */
export const UpdatePasswordSchema = Joi.object({
  old_password: Joi.string().required(),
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

  confirm_password: Joi.ref("new_password"),
}).with("new_password", "confirm_password");

/** Joi Validation Schema to create a new or update a user's address */
export const UserAddressDataSchema = Joi.object({
  location: Joi.object({
    coordinates: Joi.array<number>().required(),
  })
    .unknown(true)
    .required(),
  country: Joi.string().required(),
  state: Joi.string().required(),
  name: Joi.string().trim(),
  latitude: Joi.number().required(),
  longitude: Joi.number().required(),
}).required();
