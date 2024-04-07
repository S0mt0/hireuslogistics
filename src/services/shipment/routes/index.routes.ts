import { Router } from "express";

import { authenticator, validate } from "../../../library";
import * as _ from "../validation-schema";
import { shipmentController } from "../controller";

/**
 * Shipment Routes
 */
export default (router: Router) => {
  // create-shipment
  router.post(
    "/shipment",
    authenticator,
    validate(_.NewShipmentValidationSchema),
    shipmentController.createShipment
  );
};
