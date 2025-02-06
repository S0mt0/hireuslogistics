import { Router } from "express";

import { vendorController } from "../controller";

import {
  authenticator,
  validateRoles,
} from "../../../library";


/**  Admin Services */
export default (router: Router) => {
  /* ************* VENDOR ROUTES ************* */
 
  /////////////////////////// ADMIN VENDOR ROUTE /////////////////////////
  // admin route to get a vendor
  router.get(
    "/v/:vendorId/profile",
    authenticator,
    validateRoles(["admin", "user"], { message: "This route is exclusive to admin" }),
    vendorController.getVendor
  );

  // admin route to get all vendors
  router
    .route("/v/vendors")
    .get(
      authenticator,
      validateRoles(["admin"], { message: "This route is exclusive to admin" }),
      vendorController.getVendors
    )

  // admin route to delete a vendors
  router.delete(
    "/v/:vendorId",
    authenticator,
    validateRoles(["admin"], { message: "This route is exclusive to admin" }),
    vendorController.deleteVendor
  );
};
