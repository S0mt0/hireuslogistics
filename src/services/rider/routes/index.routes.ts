import { Router } from "express";

import { authenticator, validate, validateRoles } from "../../../library";
import * as _ from "../validation-schema";
import { controller } from "../controller";

/**  Rider Services */
export default (router: Router) => {
  /* ************* RIDER ROUTES ************* */
  // Authentication
  router.post(
    "/r/register",
    authenticator,
    validateRoles(["company"], {
      message:
        "Riders can only be registered under a company and by the company.",
    }),
    validate(_.SignUpDataSchema),
    controller.register
  );

  // login
  router.post("/r/login", validate(_.LoginDataSchema), controller.logIn);

  // forgot password
  router.post(
    "/r/forgot-password",
    validate(_.EmailDataSchema),
    controller.forgotPassword
  );

  // verify password-reset code
  router.post(
    "/r/verify-password-reset-code",
    validate(_.ResetPasswordSchema),
    controller.verifyPasswordResetCode
  );

  // resend password-reset code
  router.get("/r/password/resend-code", controller.resendPasswordResetCode);

  // password-reset
  router.put(
    "/r/reset-password",
    validate(_.NewPasswordSchema),
    controller.resetPassword
  );

  router.get(
    "/riders",
    authenticator,
    validateRoles(["rider", "admin", "user"], {
      message: "This route is exclusive to  users, admin and riders🏍️🏍️🏍️",
    }),
    controller.searchRiders
  );

  /*********** UPDATES **********/
  router
    .route("/r/profile")
    .get(
      authenticator,
      validateRoles(["rider", "user"], {
        message: "This route is exclusive to users and riders🏍️🏍️🏍️",
      }),
      controller.getProfile
    )
    .patch(
      authenticator,
      validateRoles(["rider"], {
        message: "This route is exclusive to riders🏍️🏍️🏍️",
      }),
      validate(_.ProfileUpdateDataSchema, _.ProfileAvatarSchema),
      controller.updateProfile
    );

  // Update Password
  router.patch(
    "/r/update-password",
    authenticator,
    validateRoles(["rider"], {
      message: "This route is exclusive to riders🏍️🏍️🏍️",
    }),
    validate(_.UpdatePasswordSchema),
    controller.changePassword
  );

  router.put(
    "/r/address",
    authenticator,
    validateRoles(["rider"], {
      message: "This route is exclusive to riders🏍️🏍️🏍️",
    }),
    validate(_.UserAddressSchema),
    controller.setAddress
  );

  router.post(
    "/r/report-rider",
    authenticator,
    validateRoles(["user"]),
    validate(_.ReportRiderDataSchema),
    controller.reportRider
  );

  router.get(
    "/r/shipments/get-shipments-within",
    authenticator,
    validateRoles(["rider"], {
      message: "This route is exclusive to riders🏍️🏍️🏍️",
    }),
    controller.getNearbyPendingShipments
  );

  router.get(
    "/r/get-nearby-riders",
    authenticator,
    validateRoles(["user", "rider"], {
      message: "This route is exclusive to users and riders🏍️🏍️🏍️",
    }),
    controller.getNearbyRiders
  );

  router.post(
    "/r/shipments/:shipmentId/accept",
    authenticator,
    validateRoles(["rider"], {
      message: "This route is exclusive to riders🏍️🏍️🏍️",
    }),
    controller.acceptShipment
  );

  router.post(
    "/r/shipments/:shipmentId/update-status",
    authenticator,
    validateRoles(["rider"], {
      message: "This route is exclusive to riders🏍️🏍️🏍️",
    }),
    validate(_.ShipmentStatusSchema),
    controller.setShipmentStatus
  );

  router.get(
    "/r/shipments/history",
    authenticator,
    validateRoles(["rider"], {
      message: "This route is exclusive to riders🏍️🏍️🏍️",
    }),
    controller.getAllShipmentHistory
  );

  router.get(
    "/r/shipments/history/:shipmentId",
    authenticator,
    validateRoles(["rider"], {
      message: "This route is exclusive to riders🏍️🏍️🏍️",
    }),
    controller.getSingleShipmentHistory
  );

  router.get(
    "/r/insight",
    authenticator,
    validateRoles(["rider", "company"], {
      message: "This route is exclusive to riders🏍️🏍️🏍️",
    }),
    controller.lookupInsight
  );

  router.get(
    "/r/initiate-commission-payment",
    authenticator,
    validateRoles(["rider"], {
      message: "This route is exclusive to riders🏍️🏍️🏍️",
    }),
    controller.initiatePayment
  );

  router.post(
    "/r/commission-callback",
    authenticator,
    validateRoles(["rider"], {
      message: "This route is exclusive to riders🏍️🏍️🏍️",
    }),
    validate(_.PaymentCallbackSchema),
    controller.handlePaymentCallBack
  );

  router.get(
    "/r/:riderId/commissions",
    authenticator,
    validateRoles(["company", "rider", "admin"], {
      message: "This route is exclusive to company, admin and riders🏍️🏍️🏍️",
    }),
    controller.getAllCommissionHistory
  );

  router.get(
    "/r/commission",
    authenticator,
    validateRoles(["company", "rider", "admin"], {
      message: "This route is exclusive to company, admin and riders🏍️🏍️🏍️",
    }),
    controller.getACommission
  );

  router.get(
    "/r/:riderId/:commissionId/commission",
    authenticator,
    validateRoles(["company", "rider", "admin"], {
      message: "This route is exclusive to company, admin and riders🏍️🏍️🏍️",
    }),
    controller.getACommissionHistory
  );

  router.get(
    "/r/:riderId/earnings",
    authenticator,
    validateRoles(["company", "rider", "admin"], {
      message: "This route is exclusive to company, admin and riders🏍️🏍️🏍️",
    }),
    controller.getRiderDailyEarning
  );
};
