import { Router } from "express";
import { StatusCodes as status } from "http-status-codes";

import shipmentService from "../services/shipment/routes/index.routes";
import cancelShipmentService from "../services/cancel-shipment/routes/index.routes";
import reportRiderService from "../services/report/routes/index.routes";

import authService from "../services/auth/routes/index.routes";
import userService from "../services/users/routes/index.routes";
import agentService from "../services/agent/routes/index.routes";
import companyService from "../services/company/routes/index.routes";
import adminService from "../services/admin/routes/index.routes";
import riderService from "../services/rider/routes/index.routes";
import appListService from "../services/app-lists/routes/admin.routes";
import subscriptionService from "../routes/subscription/index.routes";
import shipmentV2 from "../routes/shipment/index.routes";
import vendorService from "../services/vendor/routes/index.routes";
import  notificationService  from "../services/notification/routes/index.routes";

const router = Router();

/** App router.
 * @returns all the routes for the entire app */
export default () => {
  /** auth routes */
  authService(router);

    /** notification routes */
  notificationService(router);

  /** vendor routes */
  vendorService(router);

  /** rider routes */
  riderService(router);

  shipmentV2(router);

  /** agent routes */
  agentService(router);

  subscriptionService(router);

  /** user routes */
  userService(router);

  /** company routes */
  companyService(router);

  /** shipment routes */
  shipmentService(router);

  /** cancel shipment routes */
  cancelShipmentService(router);

  /** report rider routes */
  reportRiderService(router);

  /** admin routes */
  adminService(router);
  appListService(router);

  /** Catch all route handler */
  router.use((_, res) => {
    return res.status(status.NOT_FOUND).send({
      message: "The requested route does not exist, please try again.",
    });
  });

  return router;
};
