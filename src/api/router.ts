import { Router } from "express";
import { StatusCodes as status } from "http-status-codes";

import userRoutes from "../services/user/routes/index.routes";
import shipmentRoutes from "../services/shipment/routes/index.routes";
import cancelShipmentRoutes from "../services/cancellation-reason/routes/index.routes";
import reportRiderRoutes from "../services/report/routes/index.routes";

import authService from "../services/auth/routes/index.routes";

const router = Router();

/** App router. Returns all the routes for the entire app */
export default () => {
  /** Auth services */
  authService(router);

  /** user routes */
  userRoutes(router);

  /** shipment routes */
  shipmentRoutes(router);

  /** cancel shipment routes */
  cancelShipmentRoutes(router);

  /** report rider routes */
  reportRiderRoutes(router);

  /** Catch all route handler */
  router.use((_, res) => {
    return res.status(status.NOT_FOUND).send({
      message: "The requested route does not exist, please try again.",
    });
  });

  return router;
};
