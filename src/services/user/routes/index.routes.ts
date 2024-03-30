import { Router } from "express";

import { validate } from "../../../library";
import {
  UserLoginDataValidationSchema,
  UserSignUpDataValidationSchema,
  EmailVerificationDataValidationSchema,
} from "../validation-schema";
import { userController } from "../controller";

/**
 * User registration and authentication routes
 * @returns User Routes
 */
export default (router: Router) => {
  // sign-up route
  router.post(
    "/auth/sign-up",
    validate(UserSignUpDataValidationSchema),
    userController.signUp
  );

  // verify email route
  router.post(
    "/auth/verify-email",
    validate(EmailVerificationDataValidationSchema),
    userController.verifyEmail
  );

  // login route
  router.post(
    "/auth/login",
    validate(UserLoginDataValidationSchema),
    userController.logIn
  );
};
