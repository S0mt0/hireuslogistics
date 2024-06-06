import { Router } from "express";

import { authenticator, validate } from "../../../library";
import * as _ from "../validation-schema";
import { controller } from "../controller";

/** Shipment Routes */
export default (router: Router) => {
  router
    .route("/shipment")
    .post(
      authenticator,
      validate(_.NewShipmentDataSchema),
      controller.createShipment
    )
    .get(authenticator, controller.getAllShipment);

  router
    .route("/shipment/:shipmentId")
    .patch(authenticator, controller.updateShipment)
    .get(authenticator, controller.getSingleShipment)
    .delete(authenticator, controller.deleteShipment);

  router.post(
    "/shipment/:shipmentId/review",
    authenticator,
    validate(_.ReviewShipmentSchema),
    controller.reviewShipment
  );
};
