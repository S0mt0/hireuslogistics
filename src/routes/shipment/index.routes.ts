import { Router } from "express";

import { authenticator, validate } from "../../library/middlewares";
import * as controller from "../../controllers";

import * as _ from "./validation-schema";

export default (router: Router) => {
  router.post(
    "/shipment-cost",
    authenticator,
    validate(_.CoordinatesSchema),
    controller.calculateShipmentCost
  );
};
