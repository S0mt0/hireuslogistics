import { Router } from "express";

import { authenticator, validate } from "../../../library";
import * as _ from "../validation-schema";
import { controller } from "../controller";

/**
 * Shipment Routes
 */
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
    .get(authenticator, controller.getSingleShipment);

  // create shipment event
  router.post(
    "/shipment/:shipmentId/event",
    authenticator,
    validate(_.EventDataSchema),
    controller.addShipmentEvent
  );

  // update shipment event
  router.patch(
    "/shipment/:shipmentId/event/:eventId",
    authenticator,
    validate(_.EventDataSchema),
    controller.updateShipmentEvent
  );
};
