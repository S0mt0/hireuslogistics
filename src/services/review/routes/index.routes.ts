import { Router } from "express";

import { authenticator, validate } from "../../../library";
import * as _ from "../validation-schema";
import { controller } from "../controller";

/**
 * Report Routes
 */
export default (router: Router) => {
  // create report
  router.post(
    "/review",
    authenticator,
    validate(_.ReviewRiderDataSchema),
    controller.reviewRider
  );
};
