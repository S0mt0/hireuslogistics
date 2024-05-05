import Joi from "joi";
import { joiPasswordExtendCore, type JoiPasswordExtend } from "joi-password";

const joiPassword = Joi.extend(joiPasswordExtendCore) as JoiPasswordExtend;

/** Joi Validation Schema for signup data */
export const AdminSignUpDataSchema = Joi.object({
  first_name: Joi.string()
    .required()
    .rule({ message: "'first_name' is required" }),

  last_name: Joi.string()
    .required()
    .rule({ message: "'last_name' is required" }),

  email: Joi.string()
    .email({ minDomainSegments: 2 })
    .required()
    .rule({ message: "'email' is required" }),

  phone: Joi.array()
    .items(Joi.string().trim().min(10).max(15))
    .required()
    .rule({
      message: "At least one phone number is required",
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

  // optional properties
  gender: Joi.string().trim().valid("male", "female").optional(),
}).required();
