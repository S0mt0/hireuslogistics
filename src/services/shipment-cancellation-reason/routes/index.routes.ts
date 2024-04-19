import { Router } from "express";

import { authenticator, validate } from "../../../library";
import * as _ from "../validation-schema";
import { cancellationReasonController } from "../controller";

/**
 * Shipment Routes
 */
export default (router: Router) => {
  // get single shipment
  router.post(
    "/shipment/:shipmentId/cancel",
    authenticator,
    validate(_.CancellationReasonSchema),
    cancellationReasonController.cancelShipment
  );
};
