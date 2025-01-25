import { Router } from "express";

import {
  authenticator,
  validate,
  validateProfilePayload,
  validateRoles,
} from "../../../library";
import * as _ from "../validation-schema";
import { controller } from "../controller";

/**  Rider Services */
export default (router: Router) => {
  /*********** UPDATES **********/
  router
    .route("/c/profile")
    .get(
      authenticator,
      validateRoles(["company"], {
        message: "This route is exclusive to company accounts🏢🏢🏢",
      }),
      controller.getProfile
    )
    .patch(
      authenticator,
      validateRoles(["company"], {
        message: "This route is exclusive to company accounts🏢🏢🏢",
      }),
      validateProfilePayload(_.ProfileUpdateDataSchema, _.ProfileAvatarSchema),
      controller.updateProfile
    );

  // Update Password
  router.patch(
    "/c/update-password",
    authenticator,
    validateRoles(["company"], {
      message: "This route is exclusive to company accounts🏢🏢🏢",
    }),
    validate(_.UpdatePasswordSchema),
    controller.changePassword
  );

  router.get(
    "/c/lookup-rider/:riderId",
    authenticator,
    validateRoles(["company"], {
      message: "This route is exclusive to company accounts🏢🏢🏢",
    }),
    controller.lookupRider
  );

  router.post(
    "/c/riders/stat/:riderId",
    authenticator,
    validateRoles(["company"], {
      message: "This route is exclusive to company accounts🏢🏢🏢",
    }),
    controller.handleRiderStatus
  );

  router.get(
    "/c/riders",
    authenticator,
    validateRoles(["company"], {
      message: "This route is exclusive to company accounts🏢🏢🏢",
    }),
    controller.getRiders
  );

<<<<<<< HEAD
  /*********** ADMIN **********/
  router.get(
    "/c/company-riders",
    authenticator,
    validateRoles(["admin", "user"], {
      message: "This route is exclusive to admin and users accounts🏢🏢🏢",
    }),
    controller.fetchAllCompaniesWithRiders
  );


=======
>>>>>>> origin/main
  // router.get(
  //   "/c/insight",
  //   authenticator,
  //   validateRoles(["company"], {
  //     message: "This route is exclusive to company accounts🏢🏢🏢",
  //   }),
  //   controller.lookupInsight
  // );
};
