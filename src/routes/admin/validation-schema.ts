import Joi from "joi";
import { joiPasswordExtendCore, type JoiPasswordExtend } from "joi-password";

const joiPassword = Joi.extend(joiPasswordExtendCore) as JoiPasswordExtend;

/** Joi Validation Schema for signup data */
export const SignUpDataSchema = Joi.object({
  first_name: Joi.string().required(),

  last_name: Joi.string().required(),

  email: Joi.string().email({ minDomainSegments: 2 }).required(),

  phone: Joi.array().items(Joi.string().trim().min(10).max(15)).required(),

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
}).required();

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

/** Joi Validation Schema for signup data */
export const RiderSignUpSchema = Joi.object({
  first_name: Joi.string().required(),

  last_name: Joi.string().required(),

  phone: Joi.string().min(10).max(15).required(),
  email: Joi.string().email({ minDomainSegments: 2 }).required(),

  plate_number: Joi.string().required(),

  bike_brand: Joi.string().required(),

  company_id: Joi.string().required(),

  guarantor: Joi.object({
    name: Joi.string().required(),
    phone: Joi.string().min(10).max(15).required(),
    address_text: Joi.string(),
  }).required(),
}).required();

export const ProfileUpdateDataSchema = Joi.object({
  first_name: Joi.string(),

  last_name: Joi.string(),

  email: Joi.string().email({ minDomainSegments: 2 }),

  phone: Joi.string().trim().min(10).max(15),

  plate_number: Joi.string(),

  bike_brand: Joi.string(),

  avatarUrl: Joi.string(),

  bio: Joi.string().min(5).max(400),

  gender: Joi.string().trim().valid("male", "female"),

  username: Joi.string(),

  presence: Joi.string().valid("offline", "online"),

  guarantor: Joi.object({
    name: Joi.string(),
    phone: Joi.string().min(10).max(15),
    address_text: Joi.string(),
  }),
})
  .required()
  .unknown(true);

export const ProfileAvatarSchema = Joi.object({
  avatar: Joi.object({
    filename: Joi.string(),

    fieldName: Joi.string(),

    originalFilename: Joi.string(),

    path: Joi.string().required(),

    headers: Joi.object({
      "content-disposition": Joi.string(),
      "content-type": Joi.string().valid(
        "image/jpeg",
        "image/jpg",
        "image/gif",
        "image/png"
      ),
    }),

    size: Joi.number().max(5000000), // Max of 5 megabytes(MB) per profile image

    name: Joi.string().required(),

    type: Joi.string()
      .valid("image/jpeg", "image/jpg", "image/gif", "image/png")
      .required(),

    bytes: Joi.number(),
  }).unknown(true),
});

// company section
export const CompanySignUpSchema = Joi.object({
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

  company_name: Joi.string().min(4).required(),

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
  }).required(),

  terms_of_service: Joi.boolean().valid(true).required(),

  referrer: Joi.string().trim(),
}).required();
