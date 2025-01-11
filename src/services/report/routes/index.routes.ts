import { Router } from "express";

import { authenticator, validate, validateRoles } from "../../../library";
import * as _ from "../validation-schema";
import { controller } from "../controller";

/** Report Routes */
export default (router: Router) => {
  // create report
  router.post(
    "/u/report",
    authenticator,
    validateRoles(["user"], {
      message:
        "Riders can only be reported by a 'vendor' or 'personal' account user.",
    }),
    validate(_.ReportRiderDataSchema),
    controller.reportRider
  );
};
