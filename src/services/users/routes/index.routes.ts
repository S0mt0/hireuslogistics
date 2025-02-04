import { Router } from "express";

import {
  authenticator,
  validate,
  validateProfilePayload,
} from "../../../library";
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
      validateProfilePayload(_.ProfileUpdateDataSchema, _.ProfileAvatarSchema),
      controller.updateProfile
    );

  router.get("/u/lookup-rider/:riderId", authenticator, controller.lookupRider);

  // Update Password
  router.patch(
    "/u/update-password",
    authenticator,
    validate(_.UpdatePasswordSchema),
    controller.changePassword
  );

  router.put(
    "/u/addresses",
    authenticator,
    validate(_.UserAddressSchema),
    controller.addAddress
  );

  router
    .route("/u/addresses/:addressId")
    .patch(
      authenticator,
      validate(_.UserAddressUpdateSchema),
      controller.updateAddress
    )
    .delete(authenticator, controller.removeAddress);
};
