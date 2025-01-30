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
const controller_1 = require("../controller");
const library_1 = require("../../../library");
const _ = __importStar(require("../validation-schema"));
/**  Admin Services */
exports.default = (router) => {
    /* ************* AGENT ROUTES ************* */
    // create new agent
    router.post("/agent/register", library_1.authenticator, (0, library_1.validateRoles)(["admin"], {
        message: "Agent can only be registered under an admin.",
    }), (0, library_1.validate)(_.SignUpDataSchema), controller_1.agentController.register);
    // verify email
    router.post("/agent/verify-email", (0, library_1.validate)(_.VerifyEmailDataSchema), controller_1.agentController.verifyEmail);
    // log in agent
    router.post("/agent/login", (0, library_1.validate)(_.LoginDataSchema), controller_1.agentController.logIn);
    // reset email code
    router.post("/agent/email/resend-code", controller_1.agentController.resendEmailVerificationCode);
    // resend password-reset code
    router.get("/agent/password/resend-code", controller_1.agentController.resendPasswordResetCode);
    // forgot password
    router.post("/agent/forgot-password", (0, library_1.validate)(_.EmailDataSchema), controller_1.agentController.forgotPassword);
    // verify password-reset code
    router.post("/agent/verify-password-reset-code", (0, library_1.validate)(_.ResetPasswordSchema), controller_1.agentController.verifyPasswordResetCode);
    // password-reset
    router.put("/agent/reset-password", (0, library_1.validate)(_.NewPasswordSchema), controller_1.agentController.resetPassword);
    /*********** UPDATES **********/
    router
        .route("/agent/profile")
        .get(library_1.authenticator, (0, library_1.validateRoles)(["admin", "agent"], {
        message: "This route is exclusive to ragent and admin",
    }), controller_1.agentController.getProfile)
        .patch(library_1.authenticator, (0, library_1.validateRoles)(["admin", "agent"], {
        message: "This route is exclusive to agent and admin",
    }), (0, library_1.validate)(_.ProfileUpdateDataSchema, _.ProfileAvatarSchema), controller_1.agentController.updateProfile);
    // Update Password
    router.patch("/agent/update-password", library_1.authenticator, (0, library_1.validateRoles)(["admin", "agent"], {
        message: "This route is exclusive to agent and admin",
    }), (0, library_1.validate)(_.UpdatePasswordSchema), controller_1.agentController.changePassword);
    router.put("/agent/address", library_1.authenticator, (0, library_1.validateRoles)(["admin", "agent"], {
        message: "This route is exclusive to agent and admin",
    }), (0, library_1.validate)(_.AgentAddressSchema), controller_1.agentController.setAddress);
    /*********** ADMIN **********/
    router.get("/agents", library_1.authenticator, (0, library_1.validateRoles)(["admin", "user"], {
        message: "This route is exclusive to admin accounts🏢🏢🏢",
    }), controller_1.agentController.fetchAllRider);
};
//# sourceMappingURL=index.routes.js.map