import { Router } from "express";

import { authenticator, validate } from "../../library";
import * as controller from "../../controllers";

import * as _ from "./validation-schema";

export default (router: Router) => {
  router.post(
    "/shipment/calculate-cost",
    authenticator,
    validate(_.CoordinatesSchema),
    controller.calculateShipmentCost
  );
};
