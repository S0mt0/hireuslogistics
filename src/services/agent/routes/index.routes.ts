import { Router } from "express";

import { agentController } from "../controller";
import { authenticator, validate, validateRoles } from "../../../library";
import * as _ from "../validation-schema";

/**  Admin Services */
export default (router: Router) => {
  /* ************* AGENT ROUTES ************* */
  // create new agent
  router.post(
    "a/agent/register",
    authenticator,
    validateRoles(["admin"], {
      message: "Agent can only be registered under an admin.",
    }),
    validate(_.SignUpDataSchema),
    agentController.register
  );

  // verify email
  router.post(
    "/agent/verify-email",
    validate(_.VerifyEmailDataSchema),
    agentController.verifyEmail
  );

  // log in agent
  router.post(
    "/agent/login",
    validate(_.LoginDataSchema),
    agentController.logIn
  );

  // reset email code
  router.post(
    "/agent/email/resend-code",
    agentController.resendEmailVerificationCode
  );

   // resend password-reset code
   router.get("/agent/password/resend-code", agentController.resendPasswordResetCode);

  // forgot password
  router.post(
    "/agent/forgot-password",
    validate(_.EmailDataSchema),
    agentController.forgotPassword
  );

  // verify password-reset code
  router.post(
    "/agent/verify-password-reset-code",
    validate(_.ResetPasswordSchema),
    agentController.verifyPasswordResetCode
  );

    // password-reset
    router.put(
      "/agent/reset-password",
      validate(_.NewPasswordSchema),
      agentController.resetPassword
    );

     /*********** UPDATES **********/
  router
  .route("/agent/profile")
  .get(
    authenticator,
    validateRoles(["admin", "agent"], {
      message: "This route is exclusive to ragent and admin",
    }),
    agentController.getProfile
  )
  .patch(
    authenticator,
    validateRoles(["admin", "agent"], {
      message: "This route is exclusive to agent and admin",
    }),
    validate(_.ProfileUpdateDataSchema, _.ProfileAvatarSchema),
    agentController.updateProfile
  );

// Update Password
router.patch(
  "/agent/update-password",
  authenticator,
  validateRoles(["admin", "agent"], {
    message: "This route is exclusive to agent and admin",
  }),
  validate(_.UpdatePasswordSchema),
  agentController.changePassword
);

router.put(
  "/agent/address",
  authenticator,
  validateRoles(["admin", "agent"], {
    message: "This route is exclusive to agent and admin",
  }),
  validate(_.AgentAddressSchema),
  agentController.setAddress
);

 /*********** ADMIN **********/
 router.get(
  "/a/agents",
  authenticator,
  validateRoles(["admin", "user"], {
    message: "This route is exclusive to admin accounts🏢🏢🏢",
  }),
  agentController.fetchAllRider
);
};
