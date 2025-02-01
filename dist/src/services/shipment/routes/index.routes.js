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
const library_1 = require("../../../library");
const _ = __importStar(require("../validation-schema"));
const controller_1 = require("../controller");
/** Shipment Routes */
exports.default = (router) => {
    router
        .route("/shipment")
        .post(library_1.authenticator, (0, library_1.validate)(_.NewShipmentDataSchema), (0, library_1.validateRoles)(["user", "admin", "x-admin"]), controller_1.controller.createShipment)
        .get(library_1.authenticator, (0, library_1.validateRoles)(["user", "admin", "x-admin"]), controller_1.controller.getAllShipment);
    router.post("/shipment/initiate-checkout", library_1.authenticator, (0, library_1.validateRoles)(["user"]), controller_1.controller.initiatePayment);
    router.post("/shipment/payment-callback", library_1.authenticator, (0, library_1.validateRoles)(["user"]), (0, library_1.validate)(_.PaymentCallbackSchema), controller_1.controller.handlePaymentCallBack);
    router
        .route("/shipment/:shipmentId")
        .patch(library_1.authenticator, (0, library_1.validateRoles)(["user", "admin", "x-admin"]), controller_1.controller.updateShipment)
        .get(library_1.authenticator, (0, library_1.validateRoles)(["user", "admin", "x-admin"]), controller_1.controller.getSingleShipment)
        .delete(library_1.authenticator, (0, library_1.validateRoles)(["user", "admin", "x-admin"]), controller_1.controller.deleteShipment);
    router.post("/shipment/:shipmentId/review", library_1.authenticator, (0, library_1.validate)(_.ReviewShipmentSchema), (0, library_1.validateRoles)(["user", "admin", "x-admin"]), controller_1.controller.reviewShipment);
    // cancel a shipment
    router.post("/shipment/:shipmentId/cancel", library_1.authenticator, (0, library_1.validate)(_.CancellationReasonSchema), (0, library_1.validateRoles)(["user", "admin", "x-admin"]), controller_1.controller.cancelShipment);
    // After a shipment gets cancelled for any reason, it is considered archived, therefore inactive. However, a user can choose to continue with the shipment instead of creating an entirely new one. For this purpose, hence the route
    router.get("/shipment/:shipmentId/resume", library_1.authenticator, (0, library_1.validateRoles)(["user", "admin", "x-admin"]), controller_1.controller.resumeShipment);
};
//# sourceMappingURL=index.routes.js.map