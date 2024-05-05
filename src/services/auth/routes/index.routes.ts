import { Router } from "express";

import { validate } from "../../../library";
import * as _ from "../validation-schema";
import { controller } from "../controller";

/**  Auth Services */
export default (router: Router) => {
  /* ************* AUTHENTICATION ROUTES ************* */
  // sign-up
  router.post("/auth/sign-up", validate(_.SignUpDataSchema), controller.signUp);

  // verify email
  router.post(
    "/auth/verify-email",
    validate(_.VerifyEmailDataSchema),
    controller.verifyEmail
  );

  // login
  router.post("/auth/login", validate(_.LoginDataSchema), controller.logIn);

  // forgot password
  router.post(
    "/auth/forgot-password",
    validate(_.EmailDataSchema),
    controller.forgotPassword
  );

  // verify password-reset code
  router.post(
    "/auth/verify-password-reset-code",
    validate(_.ResetPasswordSchema),
    controller.verifyPasswordResetCode
  );

  // resend password-reset code
  router.get("/auth/password/resend-code", controller.resendPasswordResetCode);

  // resend emai verification code
  router.get("/auth/email/resend-code", controller.resendEmailVerificationCode);

  // password-reset
  router.post(
    "/auth/reset-password",
    validate(_.NewPasswordSchema),
    controller.resetPassword
  );
};
