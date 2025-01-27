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
/**  Auth Services */
exports.default = (router) => {
    /* ************* AUTHENTICATION ROUTES ************* */
    // sign-up
    router.post("/auth/sign-up", (0, library_1.validate)(_.SignUpDataSchema), controller_1.controller.signUp);
    // verify email
    router.post("/auth/verify-email", (0, library_1.validate)(_.VerifyEmailDataSchema), controller_1.controller.verifyEmail);
    // login
    router.post("/auth/login", (0, library_1.validate)(_.LoginDataSchema), controller_1.controller.logIn);
    // forgot password
    router.post("/auth/forgot-password", (0, library_1.validate)(_.EmailDataSchema), controller_1.controller.forgotPassword);
    // verify password-reset code
    router.post("/auth/verify-password-reset-code", (0, library_1.validate)(_.ResetPasswordSchema), controller_1.controller.verifyPasswordResetCode);
    // resend password-reset code
    router.get("/auth/password/resend-code", controller_1.controller.resendPasswordResetCode);
    // resend emai verification code
    router.get("/auth/email/resend-code", controller_1.controller.resendEmailVerificationCode);
    // password-reset
    router.put("/auth/reset-password", (0, library_1.validate)(_.NewPasswordSchema), controller_1.controller.resetPassword);
};
//# sourceMappingURL=index.routes.js.map