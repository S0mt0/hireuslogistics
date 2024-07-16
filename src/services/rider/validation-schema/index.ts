import Joi from "joi";
import { joiPasswordExtendCore, type JoiPasswordExtend } from "joi-password";

const joiPassword = Joi.extend(joiPasswordExtendCore) as JoiPasswordExtend;

/*=======================================SIGNUP SCHEMA STARTS HERE=======================================*/
/** Joi Validation Schema for signup data */
export const SignUpDataSchema = Joi.object({
  first_name: Joi.string().required(),

  last_name: Joi.string().required(),

  phone: Joi.string().min(10).max(15).required(),
  email: Joi.string().email({ minDomainSegments: 2 }).required(),

  plate_number: Joi.string().required(),

  bike_brand: Joi.string().required(),

  guarantor: Joi.object({
    name: Joi.string().required(),
    phone: Joi.string().min(10).max(15).required(),
    address_text: Joi.string(),
  }).required(),
}).required();
/*=======================================SIGNUP SCHEMA ENDS HERE=======================================*/

/** Joi Validation Schema for email verification data */
export const VerifyEmailDataSchema = Joi.object({
  verification_code: Joi.string().trim().required(),
});

/** Joi Validation Schema for login data */
export const LoginDataSchema = Joi.object({
  login: Joi.string().trim().required(),
  password: Joi.string().trim().required(),
});

/** Joi Validation Schema for email data */
export const EmailDataSchema = Joi.object({
  email: Joi.string().email({ minDomainSegments: 2 }).required(),
});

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

/** Joi Validation Schema for profile update data */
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

/** Joi Validation Schema to create a new or update a user's address */
export const UserAddressSchema = Joi.object({
  country: Joi.string().required(),
  state: Joi.string().required(),
  address_text: Joi.string().trim().required(),
  latitude: Joi.number().required(),
  longitude: Joi.number().required(),
}).required();

/** Joi Validation Schema for a report data */
export const ReportRiderDataSchema = Joi.object({
  message: Joi.string().trim().min(10).required(),
  riderId: Joi.string().required(),
}).required();

/** Joi Validation Schema for a report data */
export const ShipmentStatusSchema = Joi.object({
  status: Joi.string().trim().valid("ongoing", "delivered").required(),
}).required();

export const PaymentCallbackSchema = Joi.object({
  status: Joi.string().required(),
  tx_ref: Joi.string().required(),
  transaction_id: Joi.string().required(),
});
