import { Router } from "express";

import * as controller from "../../controllers";
import { authenticator, validate, validateRoles } from "../../library";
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

  /* ************* DASHBOARD ROUTES ************* */
  // Riders section
  router
    .route("/a/riders")
    .post(
      authenticator,
      validateRoles(["admin", "x-admin", "agent", "editor"]),
      validate(_.RiderSignUpSchema),
      controller.addRider
    )
    .get(
      authenticator,
      validateRoles(["admin", "x-admin", "agent", "editor"]),
      controller.getAllRiders
    );

  router
    .route("/a/riders/:riderId")
    .patch(
      authenticator,
      validateRoles(["admin", "x-admin", "agent", "editor"]),
      validate(_.ProfileUpdateDataSchema, _.ProfileAvatarSchema),
      controller.updateRider
    )
    .get(
      authenticator,
      validateRoles(["admin", "x-admin", "agent", "editor"]),
      controller.getRider
    )
    .delete(
      authenticator,
      validateRoles(["admin", "x-admin", "agent", "editor"]),
      controller.removeRider
    );

  // Company section
  router
    .route("/a/company")
    .post(
      authenticator,
      validateRoles(["admin", "x-admin", "agent", "editor"]),
      validate(_.CompanySignUpSchema),
      controller.addCompany
    )
    .get(
      authenticator,
      validateRoles(["admin", "x-admin", "agent", "editor"]),
      controller.getAllCompanies
    );

  router
    .route("/a/company/:companyId")
    .get(
      authenticator,
      validateRoles(["admin", "x-admin", "agent", "editor"]),
      controller.getCompany
    )
    .delete(
      authenticator,
      validateRoles(["admin", "x-admin", "agent", "editor"]),
      controller.removeRider
    );
};
