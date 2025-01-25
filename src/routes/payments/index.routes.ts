import { Router } from "express";

import { authenticator, validate } from "../../library/middlewares";
import * as controller from "../../controllers";

import * as _ from "./validation-schema";

export default (router: Router) => {
  router.post(
    "/initiate-subscription",
    authenticator,
    validate(_.InitiateSubscriptionSchema),
    controller.initiateSubscription
  );

  router.post(
    "/payment-callback",
    authenticator,
    validate(_.PaymentCallbackSchema),
    controller.handlePaymentCallBack
  );
};
