import { Router } from "express";

import { adminController } from "../controller";
// import { authenticator, validate, validateRoles } from "../../../library";


/**  Admin Services */
export default (router: Router) => {
  /* ************* ADMIN ROUTES ************* */
  // Log out route
  router.post("/a/sign-out", adminController.logout);

  // refresh token route
  router.get("/a/refresh-token", adminController.refreshToken);

  // get total riders, vendors, users and shipments route

  router.get("/a/summary", adminController.getSummary);
  
};
