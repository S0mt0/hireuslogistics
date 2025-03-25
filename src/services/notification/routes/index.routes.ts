import { Router } from "express";
import { controller } from "../controller";
import { authenticator, validateRoles} from "../../../library";

export default (router: Router) => {
  router.get(
    "/notifications/:recipientId",
    authenticator,
    validateRoles(["user", "rider"]),
    controller.getUserNotification
  );

  router.get(
    "/notifications/:userId/:notificationId",
    authenticator,
    validateRoles(["user", "rider"]),
    controller.getSingleNotification
  );

  router.get(
    "/notifications/:userId/:notificationId/read",
    authenticator,
    validateRoles(["user", "rider", "personal"]),
    controller.markNotificationAsRead
  );
};
