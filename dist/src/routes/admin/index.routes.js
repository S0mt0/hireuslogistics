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
const controller = __importStar(require("../../controllers"));
const library_1 = require("../../library");
const _ = __importStar(require("./validation-schema"));
/**  Auth Services */
exports.default = (router) => {
    /* ************* AUTHENTICATION ROUTES ************* */
    // sign-up
    router.post("/auth/a/sign-up", (0, library_1.validate)(_.SignUpDataSchema), controller.signUp);
    // verify email
    router.post("/auth/a/verify-email", (0, library_1.validate)(_.VerifyEmailDataSchema), controller.verifyEmail);
    // login
    router.post("/auth/a/login", (0, library_1.validate)(_.LoginDataSchema), controller.logIn);
    // forgot password
    router.post("/auth/a/forgot-password", (0, library_1.validate)(_.EmailDataSchema), controller.forgotPassword);
    // verify password-reset code
    router.post("/auth/a/verify-password-reset-code", (0, library_1.validate)(_.ResetPasswordSchema), controller.verifyPasswordResetCode);
    // resend password-reset code
    router.get("/auth/a/password/resend-code", controller.resendPasswordResetCode);
    // resend emai verification code
    router.get("/auth/a/email/resend-code", controller.resendEmailVerificationCode);
    // password-reset
    router.put("/auth/a/reset-password", (0, library_1.validate)(_.NewPasswordSchema), controller.resetPassword);
    /* ************* DASHBOARD ROUTES ************* */
    // Riders section
    router
        .route("/a/riders")
        .post(library_1.authenticator, (0, library_1.validateRoles)(["admin", "x-admin", "agent", "editor"]), (0, library_1.validate)(_.RiderSignUpSchema), controller.addRider)
        .get(library_1.authenticator, (0, library_1.validateRoles)(["admin", "x-admin", "agent", "editor"]), controller.getAllRiders);
    router
        .route("/a/riders/:riderId")
        .patch(library_1.authenticator, (0, library_1.validateRoles)(["admin", "x-admin", "agent", "editor"]), (0, library_1.validate)(_.ProfileUpdateDataSchema, _.ProfileAvatarSchema), controller.updateRider)
        .get(library_1.authenticator, (0, library_1.validateRoles)(["admin", "x-admin", "agent", "editor"]), controller.getRider)
        .delete(library_1.authenticator, (0, library_1.validateRoles)(["admin", "x-admin", "agent", "editor"]), controller.removeRider);
    // Company section
    router
        .route("/a/company")
        .post(library_1.authenticator, (0, library_1.validateRoles)(["admin", "x-admin", "agent", "editor"]), (0, library_1.validate)(_.CompanySignUpSchema), controller.addCompany)
        .get(library_1.authenticator, (0, library_1.validateRoles)(["admin", "x-admin", "agent", "editor"]), controller.getAllCompanies);
    router
        .route("/a/company/:companyId")
        .get(library_1.authenticator, (0, library_1.validateRoles)(["admin", "x-admin", "agent", "editor"]), controller.getCompany)
        .delete(library_1.authenticator, (0, library_1.validateRoles)(["admin", "x-admin", "agent", "editor"]), controller.removeRider);
};
//# sourceMappingURL=index.routes.js.map