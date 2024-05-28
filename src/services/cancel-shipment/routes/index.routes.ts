import { Router } from "express";

import { authenticator, validate } from "../../../library";
import * as _ from "../validation-schema";
import { controller } from "../controller";

/**
 * Shipment Routes
 */
export default (router: Router) => {
  // cancel a shipment
  router.post(
    "/shipment/:shipmentId/cancel",
    authenticator,
    validate(_.CancellationReasonSchema),
    controller.cancelShipment
  );

  // After a shipment gets cancelled for any reason, it is considered archived, therefore inactive. However, a user can choose to continue with the shipment instead of creating an entirely new one. For this purpose, hence the route
  router.get(
    "/shipment/:shipmentId/resume",
    authenticator,
    controller.resumeShipment
  );
};
