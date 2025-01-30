"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
const middlewares_1 = require("../../library/middlewares");
const controller = __importStar(require("../../controllers"));
const _ = __importStar(require("./validation-schema"));
exports.default = (router) => {
    router
        .route("/subscriptions")
        .get(controller.getAllPlans)
        .post(middlewares_1.authenticator, (0, middlewares_1.validateRoles)(["admin", "x-admin"], {
        message: "Exclusive to admins👊, please get the right permission.",
    }), (0, middlewares_1.validate)(_.NewSubscriptionSchema), controller.createSubscription);
    router
        .route("/subscriptions/:subscriptionId")
        .patch(middlewares_1.authenticator, (0, middlewares_1.validateRoles)(["admin", "x-admin"], {
        message: "Exclusive to admins👊, please get the right permission.",
    }), (0, middlewares_1.validate)(_.UpdateSubscriptionSchema), controller.updateSubscription)
        .delete(middlewares_1.authenticator, (0, middlewares_1.validateRoles)(["admin", "x-admin"], {
        message: "Exclusive to admins👊, please get the right permission.",
    }), controller.deletePlan);
    router.post("/initiate-subscription", middlewares_1.authenticator, (0, middlewares_1.validate)(_.InitiateSubscriptionSchema), controller.initiateSubscription);
    router.post("/subscription-callback", middlewares_1.authenticator, (0, middlewares_1.validate)(_.PaymentCallbackSchema), controller.handlePaymentCallBack);
};
//# sourceMappingURL=index.routes.js.map