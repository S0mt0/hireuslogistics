import { Router } from "express";

import * as controller from "../../controllers";
import { validate } from "../../library";
import * as _ from "./validation-schema";

/**  Auth Services */
export default (router: Router) => {
  /* ************* AUTHENTICATION ROUTES ************* */
  // sign-up
  router.post(
    "/auth/a/sign-up",
    validate(_.SignUpDataSchema),
    controller.signUp
  );

  // verify email
  router.post(
    "/auth/a/verify-email",
    validate(_.VerifyEmailDataSchema),
    controller.verifyEmail
  );

  // login
  router.post("/auth/a/login", validate(_.LoginDataSchema), controller.logIn);

  // forgot password
  router.post(
    "/auth/a/forgot-password",
    validate(_.EmailDataSchema),
    controller.forgotPassword
  );

  // verify password-reset code
  router.post(
    "/auth/a/verify-password-reset-code",
    validate(_.ResetPasswordSchema),
    controller.verifyPasswordResetCode
  );

  // resend password-reset code
  router.get(
    "/auth/a/password/resend-code",
    controller.resendPasswordResetCode
  );

  // resend emai verification code
  router.get(
    "/auth/a/email/resend-code",
    controller.resendEmailVerificationCode
  );

  // password-reset
  router.put(
    "/auth/a/reset-password",
    validate(_.NewPasswordSchema),
    controller.resetPassword
  );
};
