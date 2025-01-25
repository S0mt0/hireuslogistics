import { Router } from "express";

// import { authenticator, validate, validateRoles } from "../../../library";
// import * as _ from "../validation-schema";
import { controller } from "../controller";

/**  Auth Services */
export default (router: Router) => {
  /* ************* ADMIN ROUTES ************* */
  // Log out route
  router.post("/a/sign-out", controller.logout);

  // refresh token route
  router.get("/a/refresh-token", controller.refreshToken);
};
