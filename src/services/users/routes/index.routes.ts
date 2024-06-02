import { Router } from "express";

import { authenticator, validate } from "../../../library";
import * as _ from "../validation-schema";
import { controller } from "../controller";

/**  Auth Services */
export default (router: Router) => {
  /* ************* USERS ROUTES ************* */
  // profile
  router
    .route("/u/profile")
    .get(authenticator, controller.getProfile)
    .patch(
      authenticator,
      validate(_.ProfileUpdateDataSchema, _.ProfileAvatarSchema),
      controller.updateProfile
    );

  // Update Password
  router.patch(
    "/u/update-password",
    authenticator,
    validate(_.UpdatePasswordSchema),
    controller.changePassword
  );
};
