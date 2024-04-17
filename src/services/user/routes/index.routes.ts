import { Router } from "express";

import { authenticator, validate } from "../../../library";
import * as _ from "../validation-schema";
import { userController } from "../controller";

/**
 * User registration and authentication routes
 * @returns User Routes
 */
export default (router: Router) => {
  // *************REGISTRATION AND AUTHENTICATION ROUTES*************
  // sign-up
  router.post(
    "/auth/sign-up",
    validate(_.UserSignUpPayloadValidationSchema),
    userController.signUp
  );

  // verify email
  router.post(
    "/auth/verify-email",
    validate(_.EmailVerificationDataValidationSchema),
    userController.verifyEmail
  );

  // login
  router.post(
    "/auth/login",
    validate(_.UserLoginDataValidationSchema),
    userController.logIn
  );

  // forgot password
  router.post(
    "/auth/forgot-password",
    validate(_.EmailDataValidationSchema),
    userController.resetPasswordRequest
  );

  // verify password-reset token
  router.post(
    "/auth/verify-token",
    validate(_.VerifyPasswordRequestDataValidationSchema),
    userController.verifyPasswordResetToken
  );

  // resend password-reset token
  router.get("/auth/resend-token", userController.resendPasswordResetToken);

  // resend verify-email token
  router.get(
    "/auth/verify/resend-token",
    userController.resendVerifyEmailToken
  );

  // password-reset
  router.patch(
    "/auth/reset-password",
    validate(_.NewPasswordRequestDataValidationSchema),
    userController.resetPassword
  );

  // *************USER UPDATE ROUTES*************
  router.post(
    "/user/address",
    authenticator,
    validate(_.UserAddressValidationSchema),
    userController.addAddress
  );

  router.patch(
    "/user/address/:addressId",
    authenticator,
    validate(_.UserAddressValidationSchema),
    userController.updateAddress
  );
};
