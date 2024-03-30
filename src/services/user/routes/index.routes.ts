import { Router } from "express";

import { validate } from "../../../library";
import * as _ from "../validation-schema";
import { userController } from "../controller";

/**
 * User registration and authentication routes
 * @returns User Routes
 */
export default (router: Router) => {
  // sign-up route
  router.post(
    "/auth/sign-up",
    validate(_.UserSignUpDataValidationSchema),
    userController.signUp
  );

  // verify email route
  router.post(
    "/auth/verify-email",
    validate(_.EmailVerificationDataValidationSchema),
    userController.verifyEmail
  );

  // login route
  router.post(
    "/auth/login",
    validate(_.UserLoginDataValidationSchema),
    userController.logIn
  );

  // forgot password route
  router.post(
    "/auth/forgot-password",
    validate(_.ResetPasswordRequestDataValidationSchema),
    userController.resetPasswordRequest
  );

  // verify password-reset token route
  router.post(
    "/auth/verify-token",
    validate(_.VerifyPasswordRequestDataValidationSchema),
    userController.verifyPasswordResetToken
  );

  // resend password-reset token route
  router.get("/auth/verify-token", userController.resendPasswordResetToken);

  // password-reset route
  router.patch(
    "/auth/reset-password",
    validate(_.NewPasswordRequestDataValidationSchema),
    userController.resetPassword
  );
};
