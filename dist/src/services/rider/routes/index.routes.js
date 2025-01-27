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
/**  Rider Services */
exports.default = (router) => {
    /* ************* RIDER ROUTES ************* */
    // Authentication
    router.post("/r/register", library_1.authenticator, (0, library_1.validateRoles)(["company"], {
        message: "Riders can only be registered under a company and by the company.",
    }), (0, library_1.validate)(_.SignUpDataSchema), controller_1.controller.register);
    // verify email
    router.post("/r/verify-email", (0, library_1.validate)(_.VerifyEmailDataSchema), controller_1.controller.verifyEmail);
    // login
    router.post("/r/login", (0, library_1.validate)(_.LoginDataSchema), controller_1.controller.logIn);
    // forgot password
    router.post("/r/forgot-password", (0, library_1.validate)(_.EmailDataSchema), controller_1.controller.forgotPassword);
    // verify password-reset code
    router.post("/r/verify-password-reset-code", (0, library_1.validate)(_.ResetPasswordSchema), controller_1.controller.verifyPasswordResetCode);
    // resend password-reset code
    router.get("/r/password/resend-code", controller_1.controller.resendPasswordResetCode);
    // resend emai verification code
    router.get("/r/email/resend-code", controller_1.controller.resendEmailVerificationCode);
    // password-reset
    router.put("/r/reset-password", (0, library_1.validate)(_.NewPasswordSchema), controller_1.controller.resetPassword);
    /*********** UPDATES **********/
    router
        .route("/r/profile")
        .get(library_1.authenticator, (0, library_1.validateRoles)(["rider", "user"], {
        message: "This route is exclusive to riders🏍️🏍️🏍️",
    }), controller_1.controller.getProfile)
        .patch(library_1.authenticator, (0, library_1.validateRoles)(["rider"], {
        message: "This route is exclusive to riders🏍️🏍️🏍️",
    }), (0, library_1.validate)(_.ProfileUpdateDataSchema, _.ProfileAvatarSchema), controller_1.controller.updateProfile);
    // Update Password
    router.patch("/r/update-password", library_1.authenticator, (0, library_1.validateRoles)(["rider"], {
        message: "This route is exclusive to riders🏍️🏍️🏍️",
    }), (0, library_1.validate)(_.UpdatePasswordSchema), controller_1.controller.changePassword);
    router.put("/r/address", library_1.authenticator, (0, library_1.validateRoles)(["rider"], {
        message: "This route is exclusive to riders🏍️🏍️🏍️",
    }), (0, library_1.validate)(_.UserAddressSchema), controller_1.controller.setAddress);
    router.post("/r/report-rider", library_1.authenticator, (0, library_1.validateRoles)(["user"]), (0, library_1.validate)(_.ReportRiderDataSchema), controller_1.controller.reportRider);
    router.get("/r/shipments/get-shipments-within", library_1.authenticator, (0, library_1.validateRoles)(["rider"], {
        message: "This route is exclusive to riders🏍️🏍️🏍️",
    }), controller_1.controller.getNearbyPendingShipments);
    router.get("/r/get-nearby-riders", library_1.authenticator, (0, library_1.validateRoles)(["user", "rider"], {
        message: "This route is exclusive to riders🏍️🏍️🏍️",
    }), controller_1.controller.getNearbyRiders);
    router.post("/r/shipments/:shipmentId/accept", library_1.authenticator, (0, library_1.validateRoles)(["rider"], {
        message: "This route is exclusive to riders🏍️🏍️🏍️",
    }), controller_1.controller.acceptShipment);
    router.post("/r/shipments/:shipmentId/update-status", library_1.authenticator, (0, library_1.validateRoles)(["rider"], {
        message: "This route is exclusive to riders🏍️🏍️🏍️",
    }), (0, library_1.validate)(_.ShipmentStatusSchema), controller_1.controller.setShipmentStatus);
    router.get("/r/shipments/history", library_1.authenticator, (0, library_1.validateRoles)(["rider"], {
        message: "This route is exclusive to riders🏍️🏍️🏍️",
    }), controller_1.controller.getAllShipmentHistory);
    router.get("/r/shipments/history/:shipmentId", library_1.authenticator, (0, library_1.validateRoles)(["rider"], {
        message: "This route is exclusive to riders🏍️🏍️🏍️",
    }), controller_1.controller.getSingleShipmentHistory);
    router.get("/r/insight", library_1.authenticator, (0, library_1.validateRoles)(["rider"], {
        message: "This route is exclusive to riders🏍️🏍️🏍️",
    }), controller_1.controller.lookupInsight);
    router.get("/r/initiate-commission-payment", library_1.authenticator, (0, library_1.validateRoles)(["rider"], {
        message: "This route is exclusive to riders🏍️🏍️🏍️",
    }), controller_1.controller.initiatePayment);
    router.post("/r/commission-callback", library_1.authenticator, (0, library_1.validateRoles)(["rider"], {
        message: "This route is exclusive to riders🏍️🏍️🏍️",
    }), (0, library_1.validate)(_.PaymentCallbackSchema), controller_1.controller.handlePaymentCallBack);
};
//# sourceMappingURL=index.routes.js.map