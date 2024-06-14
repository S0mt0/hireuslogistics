import { Router } from "express";

import { authenticator, validate, validateRoles } from "../../../library";
import * as _ from "../validation-schema";
import { controller } from "../controller";

/**  Rider Services */
export default (router: Router) => {
  /* ************* RIDER ROUTES ************* */
  router.post(
    "/r/sign-up",
    authenticator,
    validateRoles(
      ["company", "super admin"],
      "Riders can only be registered under a company and by the company (user)"
    ),
    validate(_.SignUpDataSchema),
    controller.register
  );

  // refresh token route
  //   router.get("/a/refresh-token", controller.refreshToken);
};
