import Joi from "joi";
import { joiPasswordExtendCore, type JoiPasswordExtend } from "joi-password";

const joiPassword = Joi.extend(joiPasswordExtendCore) as JoiPasswordExtend;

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
  profileData: Joi.object({
    first_name: Joi.string(),

    last_name: Joi.string(),

    email: Joi.string().email({ minDomainSegments: 2 }),

    phone: Joi.array().items(Joi.string().trim().min(10).max(15)),

    business_name: Joi.string(),

    business_category: Joi.string().trim(),

    other_category: Joi.string().when("business_category", {
      is: "others",
      then: Joi.required(),
    }),

    state_of_residence: Joi.string(),

    bio: Joi.string().min(5).max(400),

    gender: Joi.string().trim().valid("male", "female"),

    referrer: Joi.string(),
  })
    .unknown(true)
    .required(),

  // For profile image file validation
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

    size: Joi.number().max(10000000), // Max of 10 megabytes(MB) per profile image

    name: Joi.string().required(),

    type: Joi.string()
      .valid("image/jpeg", "image/jpg", "image/gif", "image/png")
      .required(),

    bytes: Joi.number(),
  }).unknown(true),
}).required();
