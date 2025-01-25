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

<<<<<<< HEAD
  promoCode: Joi.string(),

=======
>>>>>>> origin/main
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

  phone: Joi.alternatives().conditional(account_type, {
    is: Joi.string().valid(accounts.RIDER),
    then: Joi.string().trim().min(10).max(15).required(),
    otherwise: Joi.array()
      .items(Joi.string().trim().min(10).max(15))
      .when(account_type, {
        is: Joi.string().valid(
          accounts.PERSONAL,
          accounts.VENDOR,
          accounts.ADMIN
        ),
        then: Joi.required(),
      }),
  }),

  password: Joi.alternatives().conditional(account_type, {
    is: Joi.string().valid(accounts.RIDER),
    then: Joi.forbidden(), // Password is forbidden for 'rider'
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
    is: Joi.string().valid(accounts.PERSONAL, accounts.VENDOR, accounts.RIDER),
    then: Joi.required(),
  }),

  plate_number: Joi.string().when(account_type, {
    is: accounts.RIDER,
    then: Joi.required(),
  }),

  bike_brand: Joi.string().when(account_type, {
    is: accounts.RIDER,
    then: Joi.required(),
  }),

  guarantor: Joi.object({
    name: Joi.string().required(),
    phone: Joi.string().min(10).max(15).required(),
    address_text: Joi.string().required(),
  }).when(account_type, {
    is: accounts.RIDER,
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
