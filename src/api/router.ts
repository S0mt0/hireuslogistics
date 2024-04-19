import { Router } from "express";
import { StatusCodes as status } from "http-status-codes";

import userRoutes from "../services/user/routes/index.routes";
import shipmentRoutes from "../services/shipment/routes/index.routes";
import cancelShipmentRoutes from "../services/shipment-cancellation-reason/routes/index.routes";
import reportRiderRoutes from "../services/report/routes/index.routes";

const router = Router();

/**
 * @returns All App Routes and their Handlers
 * @summary Router
 */
export default () => {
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
