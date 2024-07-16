import { Router } from "express";

import {
  authenticator,
  validate,
  validateRoles,
} from "../../library/middlewares";
import * as controller from "../../controllers";

import * as _ from "./validation-schema";

export default (router: Router) => {
  router
    .route("/subscriptions")
    .get(controller.getAllPlans)
    .post(
      authenticator,
      validateRoles(["admin", "x-admin"], {
        message: "Exclusive to admins👊, please get the right permission.",
      }),
      validate(_.NewSubscriptionSchema),
      controller.createSubscription
    );

  router
    .route("/subscriptions/:subscriptionId")
    .patch(
      authenticator,
      validateRoles(["admin", "x-admin"], {
        message: "Exclusive to admins👊, please get the right permission.",
      }),
      validate(_.UpdateSubscriptionSchema),
      controller.updateSubscription
    )
    .delete(
      authenticator,
      validateRoles(["admin", "x-admin"], {
        message: "Exclusive to admins👊, please get the right permission.",
      }),
      controller.deletePlan
    );

  router.post(
    "/initiate-subscription",
    authenticator,
    validate(_.InitiateSubscriptionSchema),
    controller.initiateSubscription
  );

  router.post(
    "/subscription-callback",
    authenticator,
    validate(_.PaymentCallbackSchema),
    controller.handlePaymentcallBack
  );
};
