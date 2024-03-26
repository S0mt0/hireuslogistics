import Joi from "joi";
import { joiPasswordExtendCore, type JoiPasswordExtend } from "joi-password";

const joiPassword = Joi.extend(joiPasswordExtendCore) as JoiPasswordExtend;

/**
 * Joi Validation Schema to validate User registration client payload using the `validate` validation middleware
 */
export const UserRegistrationValidationSchema = Joi.object({
  email: Joi.string().email().required(),
  firstName: Joi.string().trim().required(),
  lastName: Joi.string().trim().required(),
  stateOfResidence: Joi.string().trim().required(),
  phone: Joi.string().trim().required(),

  password: joiPassword
    .string()
    .minOfSpecialCharacters(1)
    .minOfLowercase(1)
    .minOfUppercase(1)
    .minOfNumeric(1)
    .noWhiteSpaces()
    .onlyLatinCharacters()
    .doesNotInclude(["password"])
    .max(20)
    .required(),
})
  .unknown(true)
  .required();
