import { Router } from "express";

import { authenticator, validate } from "../../../library";
import * as _ from "../validation-schema";
import { shipmentController } from "../controller";

/**
 * Shipment Routes
 */
export default (router: Router) => {
  router
    .route("/shipment")
    .post(
      authenticator,
      validate(_.NewShipmentValidationSchema),
      shipmentController.createShipment
    )
    .get(authenticator, shipmentController.getAllShipment);

  // get single shipment
  router.get(
    "/shipment/:id",
    authenticator,
    shipmentController.getSingleShipment
  );

  // create shipment event
  router.post(
    "/shipment/:id/event",
    authenticator,
    validate(_.NewEventValidationSchema),
    shipmentController.addShipmentEvent
  );
};
