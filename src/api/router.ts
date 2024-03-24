import { Router } from "express";
import { StatusCodes as status } from "http-status-codes";

const router = Router();

/**
 * @returns All App Routes and their Handlers
 * @summary Router
 */
export default () => {
  /** Open routes */

  /** Protected routes */

  /** Catch all route handler */
  router.use((_, res) => {
    return res.status(status.NOT_FOUND).send({
      message:
        "The resource you are searching for does not exist or has moved to a different route",
    });
  });

  return router;
};
