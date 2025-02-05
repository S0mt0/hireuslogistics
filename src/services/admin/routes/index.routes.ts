import { Router } from "express";

// import { adminController } from "../controlle";
import { adminController } from "../controller";
import { adminCompanyController } from "../controller/admin.company";
import {
  authenticator,
  validate,
  validateProfilePayload,
  validateRoles,
} from "../../../library";
import * as _ from "../../rider/validation-schema";
import * as c from "../../auth/validation-schema";

/**  Admin Services */
export default (router: Router) => {
  /* ************* ADMIN ROUTES ************* */
  // Log out route
  router.post("/a/sign-out", adminController.logout);

  // refresh token route
  router.get("/a/refresh-token", adminController.refreshToken);

  /////////////////////////// ADMIN RIDER ROUTE /////////////////////////

  // get total riders, vendors, users and shipments route
  router.get("/a/summary", authenticator, adminController.getSummary);

  // admin route to create a riders
  router.post(
    "/a/:companyId/rider",
    authenticator,
    validateRoles(["admin"], { message: "This route is exclusive to admin" }),
    validate(_.SignUpDataSchema),
    adminController.createRider
  );

  // admin route to get a rider
  router
    .route("/a/r/:riderId/profile")
    .get(
      authenticator,
      validateRoles(["admin"], { message: "This route is exclusive to admin" }),
      adminController.getRiderProfile
    )
    .patch(
      authenticator,
      validateRoles(["admin"], {
        message: "This route is exclusive to admin",
      }),
      validateProfilePayload(_.ProfileUpdateDataSchema, _.ProfileAvatarSchema),
      adminController.updateProfile
    );

  // admin route to change a rider password
  router.patch(
    "/a/r/:riderId/update-password",
    authenticator,
    validateRoles(["admin"], { message: "This route is exclusive to admin" }),
    validate(_.NewPasswordSchema),
    adminController.changePassword
  );

  // admin route to update a rider address
  router.put(
    "/a/r/:riderId/address",
    authenticator,
    validateRoles(["admin"], {
      message: "This route is exclusive to admin",
    }),
    validate(_.UserAddressSchema),
    adminController.setAddress
  );

  // admin route to delete a rider
  router.delete(
    "/a/r/:riderId",
    authenticator,
    validateRoles(["admin"], { message: "This route is exclusive to admin" }),
    adminController.deleteRider
  );

  /////////////////////////// ADMIN COMPANY ROUTE /////////////////////////

  // admin route to create a company
  router.post(
    "/a/company",
    authenticator,
    validateRoles(["admin"], { message: "This route is exclusive to admin" }),
    validate(c.SignUpDataSchema),
    adminCompanyController.createCompany
  );

  // admin route to get a company
  router
    .route("/a/c/:companyId/profile")
    .get(
      authenticator,
      validateRoles(["admin"], { message: "This route is exclusive to admin" }),
      adminCompanyController.getCompanyProfile
    )
    .patch(
      authenticator,
      validateRoles(["admin"], {
        message: "This route is exclusive to admin",
      }),
      validateProfilePayload(_.ProfileUpdateDataSchema, _.ProfileAvatarSchema),
      adminCompanyController.updateProfile
    );

  // admin route to change a company password
  router.patch(
    "/a/c/:companyId/update-password",
    authenticator,
    validateRoles(["admin"], { message: "This route is exclusive to admin" }),
    validate(c.NewPasswordSchema),
    adminCompanyController.changePassword
  );

  // admin route to delete a company
  router.delete(
    "/a/r/:riderId",
    authenticator,
    validateRoles(["admin"], { message: "This route is exclusive to admin" }),
    adminCompanyController.deleteCompany
  );
};
