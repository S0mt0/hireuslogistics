import { Router } from "express";

import { authenticator, validate, validateRoles } from "../../../library";
import * as _ from "../validation-schema";
import { controller } from "../controller";

/**  Rider Services */
export default (router: Router) => {
  /* ************* RIDER ROUTES ************* */
  router.post(
    "/r/register",
    authenticator,
    validateRoles(["company", "super admin"], {
      message:
        "Riders can only be registered under a company and by the company (user)",
    }),
    validate(_.SignUpDataSchema),
    controller.register
  );

  // verify email
  router.post(
    "/r/verify-email",
    validate(_.VerifyEmailDataSchema),
    controller.verifyEmail
  );

  // login
  router.post("/r/login", validate(_.LoginDataSchema), controller.logIn);

  // forgot password
  router.post(
    "/r/forgot-password",
    validate(_.EmailDataSchema),
    controller.forgotPassword
  );

  // verify password-reset code
  router.post(
    "/r/verify-password-reset-code",
    validate(_.ResetPasswordSchema),
    controller.verifyPasswordResetCode
  );

  // resend password-reset code
  router.get("/r/password/resend-code", controller.resendPasswordResetCode);

  // resend emai verification code
  router.get("/r/email/resend-code", controller.resendEmailVerificationCode);

  // password-reset
  router.put(
    "/r/reset-password",
    validate(_.NewPasswordSchema),
    controller.resetPassword
  );
};
