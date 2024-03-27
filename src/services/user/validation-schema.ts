import Joi from "joi";
import { joiPasswordExtendCore, type JoiPasswordExtend } from "joi-password";

const joiPassword = Joi.extend(joiPasswordExtendCore) as JoiPasswordExtend;

/**
 * Joi Validation Schema to validate User sign-up payload using the `validate` validation middleware
 */
export const UserSignUpDataValidationSchema = Joi.object({
  // required properties
  email: Joi.string().email().required(),
  firstName: Joi.string().trim().required(),
  lastName: Joi.string().trim().required(),
  stateOfResidence: Joi.string().trim().required(),
  phone: Joi.string().trim().required(),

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

  // optional properties
  gender: Joi.string().valid("male", "female").trim().optional(),
  referrer: Joi.string().trim().optional(),
  dob: Joi.date().optional(),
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
 * Joi Validation Schema to validate user Image File Upload payload using the `validate` validation middleware
 */
export const UserImageFileValidationSchema = Joi.object({
  avatar: Joi.object({
    filename: Joi.string(),
    fieldName: Joi.string().required(),
    originalFilename: Joi.string().required(),
    path: Joi.string().required(),
    headers: Joi.object({
      "content-disposition": Joi.string().required(),
      "content-type": Joi.string()
        .valid("image/jpeg", "image/jpg", "image/gif", "image/png")
        .required(),
    }).required(),
    size: Joi.number().max(5000000).required(), // Max of 5 megabytes(MB) per image
    name: Joi.string().required(),
    type: Joi.string()
      .valid("image/jpeg", "image/jpg", "image/gif", "image/png")
      .required(),
    bytes: Joi.number(),
  }),
});
