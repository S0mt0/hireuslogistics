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

  // cancel shipment
  router.patch(
    "/shipment/:shipmentId",
    authenticator
    // shipmentController.updateShipment
  );

  // get single shipment
  router.get(
    "/shipment/:shipmentId",
    authenticator,
    shipmentController.getSingleShipment
  );

  // create shipment event
  router.post(
    "/shipment/:shipmentId/event",
    authenticator,
    validate(_.EventValidationSchema),
    shipmentController.addShipmentEvent
  );

  // update shipment event
  router.patch(
    "/shipment/:shipmentId/event/:eventId",
    authenticator,
    validate(_.EventValidationSchema),
    shipmentController.updateShipmentEvent
  );
};
