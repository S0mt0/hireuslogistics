import { Router } from "express";

import { authenticator, validate } from "../../../library";
import * as _ from "../validation-schema";
import { controller } from "../controller";

/**  Auth Services */
export default (router: Router) => {
  // ************* AUTHENTICATION ROUTES *************
  // sign-up
  router.post("/auth/sign-up", validate(_.SignUpDataSchema), controller.signUp);

  // verify email
  //   router.post(
  //     "/auth/verify-email",
  //     validate(_.VerifyEmailDataSchema),
  //     controller.verifyEmail
  //   );

  //   // login
  //   router.post("/auth/login", validate(_.LoginDataSchema), controller.logIn);

  //   // forgot password
  //   router.post(
  //     "/auth/forgot-password",
  //     validate(_.EmailDataSchema),
  //     controller.resetPasswordRequest
  //   );

  //   // verify password-reset token
  //   router.post(
  //     "/auth/verify-token",
  //     validate(_.PasswordResetDataSchema),
  //     controller.verifyPasswordResetToken
  //   );

  //   // resend password-reset token
  //   router.get("/auth/resend-token", controller.resendPasswordResetToken);

  //   // resend verify-email token
  //   router.get("/auth/verify/resend-token", controller.resendVerifyEmailToken);

  //   // password-reset
  //   router.put(
  //     "/auth/reset-password",
  //     validate(_.NewPasswordResetDataSchema),
  //     controller.resetPassword
  //   );
};
