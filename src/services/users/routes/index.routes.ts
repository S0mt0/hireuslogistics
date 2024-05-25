import { Router } from "express";

import { authenticator, validate } from "../../../library";
// import * as _ from "../validation-schema";
import { controller } from "../controller";

/**  Auth Services */
export default (router: Router) => {
  /* ************* USERS ROUTES ************* */
  // Get profile
  router.get("/user/profile", authenticator, controller.getProfile);

  // Update Password
  router.get("/user/update-password", authenticator, controller.changePassword);
};
