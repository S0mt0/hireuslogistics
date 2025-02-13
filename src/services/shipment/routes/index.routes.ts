import { Router } from "express";

import { authenticator, validate, validateRoles } from "../../../library";
import * as _ from "../validation-schema";
// import * as notify from "../../notification/validation-schema"
import { controller } from "../controller";

/** Shipment Routes */
export default (router: Router) => {
  router
    .route("/shipment")
    .post(
      authenticator,
      validate(_.NewShipmentDataSchema),
      validateRoles(["user", "admin", "x-admin"]),
      controller.createShipment
    )
    .get(
      authenticator,
      validateRoles(["user", "admin", "x-admin"]),
      controller.getAllShipment
    );

  router.post(
    "/shipment/initiate-checkout",
    authenticator,
    validateRoles(["user"]),
    controller.initiatePayment
  );

  router.post(
    "/shipment/payment-callback",
    authenticator,
    validateRoles(["user"]),
    validate(_.PaymentCallbackSchema),
    controller.handlePaymentCallBack
  );

  router
    .route("/shipment/:shipmentId")
    .patch(
      authenticator,
      validateRoles(["user", "admin", "x-admin"]),
      controller.updateShipment
    )
    .get(
      authenticator,
      validateRoles(["user", "admin", "x-admin"]),
      controller.getSingleShipment
    )
    .delete(
      authenticator,
      validateRoles(["user", "admin", "x-admin"]),
      controller.deleteShipment
    );

  router.post(
    "/shipment/:shipmentId/review",
    authenticator,
    validate(_.ReviewShipmentSchema),
    validateRoles(["user", "admin", "x-admin"]),
    controller.reviewShipment
  );

  // cancel a shipment
  router.post(
    "/shipment/:shipmentId/cancel",
    authenticator,
    validate(_.CancellationReasonSchema),
    validateRoles(["user", "admin", "x-admin"]),
    controller.cancelShipment
  );

  // After a shipment gets cancelled for any reason, it is considered archived, therefore inactive. However, a user can choose to continue with the shipment instead of creating an entirely new one. For this purpose, hence the route
  router.get(
    "/shipment/:shipmentId/resume",
    authenticator,
    validateRoles(["user", "admin", "x-admin"]),
    controller.resumeShipment
  );


};
