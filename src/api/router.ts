import { Router } from "express";
import { StatusCodes as status } from "http-status-codes";

import userRoutes from "../services/user/routes/index.routes";
import shipmentRoutes from "../services/shipment/routes/index.routes";

const router = Router();

/**
 * @returns All App Routes and their Handlers
 * @summary Router
 */
export default () => {
  /** Open routes */
  userRoutes(router);

  /** Protected routes */
  shipmentRoutes(router);

  /** Catch all route handler */
  router.use((_, res) => {
    return res.status(status.NOT_FOUND).send({
      message: "The requested route does not exist, please try again.",
    });
  });

  return router;
};
