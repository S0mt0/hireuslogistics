import { Router } from "express";

import { authenticator, validate } from "../../../library";
import * as _ from "../validation-schema";
import { reportController } from "../controller";

/**
 * Report Routes
 */
export default (router: Router) => {
  // create report
  router.post(
    "/reports",
    authenticator,
    validate(_.ReportValidationSchema),
    reportController.addReport
  );

  // update report
  router.patch(
    "/reports/:reportId",
    authenticator,
    validate(_.UpdateReportValidationSchema),
    reportController.updateReport
  );
};
