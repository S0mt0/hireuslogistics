"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.agentController = exports.AgentController = void 0;
const http_status_codes_1 = require("http-status-codes");
const library_1 = require("./../../../library");
const service_1 = require("../database/service");
const model_1 = require("../database/model");
class AgentController {
    constructor() {
        this.db = "Agent";
        /**
         * @route {POST} /api/v1/auth/agent/register
         * @access public */
        this.register = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const agent = yield this.service.createAccount(req.body, req.session.admin);
            const { code, email, token } = agent.createEmailVerificationToken();
            const mailOptions = library_1.template.others.emailVerificationTemplate(agent.fullName, code);
            yield this.mail.viaNodemailer(Object.assign(Object.assign({}, mailOptions), { to: email }));
            res.setHeader("Authorization", token);
            return res.status(http_status_codes_1.StatusCodes.CREATED).json({
                success: true,
                message: `Booyah! You have just added one new agent! Activate account using the code that was sent to ${(0, library_1.obscureEmail)(email)}`,
            });
        });
        /**
         * Handles verification of email for `agent` after signup
         * @route {POST} /api/v1/auth/agent/verify-email
         * @access public
         */
        this.verifyEmail = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { verification_code } = req.body;
            const { data, error } = (0, library_1.verifyAuthorization)(req, "That code was valid for 1 hour. Please try again.");
            if (error)
                library_1.sendError.unauthorizationError(error);
            const agent = yield this.service.findByEmail(data === null || data === void 0 ? void 0 : data.email);
            if (!agent)
                (0, library_1.reject)();
            if (agent.verified_email)
                return res.status(http_status_codes_1.StatusCodes.OK).json({
                    success: true,
                    message: "This email has been verified.",
                });
            if (verification_code.toString() !== (data === null || data === void 0 ? void 0 : data.code.toString()))
                library_1.sendError.BadRequestError("Oops! That code was not a match, try again.");
            agent.verified_email = true;
            yield agent.save();
            res.setHeader("Authorization", agent.createAccessToken());
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: "Email verification successful",
                data: { agent: agent },
            });
        });
        /**
         * @route {POST} /api/v1/agent/login
         * @access public */
        this.logIn = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const agent = yield this.service.authenticate(req.body);
            // Check if email of user trying to login is verified. If it is not yet verified, mail them a verification code instead,else log them in.
            if (!agent.verified_email) {
                const { code, email, token } = agent.createEmailVerificationToken();
                const mailOptions = library_1.template.others.emailVerificationResendTemplate(agent.fullName, code);
                yield this.mail.viaNodemailer(Object.assign(Object.assign({}, mailOptions), { to: email }));
                res.setHeader("Authorization", token);
                return library_1.sendError.unauthorizationError("Please verify your account. A code was just sent to your email.");
            }
            res.setHeader("Authorization", agent.createAccessToken());
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: "Login successful",
                data: { agent },
            });
        });
        /**
         * Handles request to resend email verification code
         * @route {GET} /api/v1/agenet/email/resend-code
         * @access public
         */
        this.resendEmailVerificationCode = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { data, error } = (0, library_1.verifyAuthorization)(req);
            if (error)
                library_1.sendError.unauthorizationError(error);
            const agent = yield this.service.findByEmail(data === null || data === void 0 ? void 0 : data.email);
            if (!agent)
                (0, library_1.reject)();
            const { code, token, email } = agent.createEmailVerificationToken();
            const mailOptions = library_1.template.others.emailVerificationResendTemplate(agent.fullName, code);
            yield this.mail.viaNodemailer(Object.assign(Object.assign({}, mailOptions), { to: email }));
            res.setHeader("Authorization", token);
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: `A code has been sent to ${(0, library_1.obscureEmail)(email)}`,
            });
        });
        /**
         * Handles initialization of request to reset password
         * @route {POST} /api/v1/agent/forgot-password
         * @access public */
        this.forgotPassword = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { email } = req.body;
            const agent = yield this.service.findByEmail(email);
            if (!agent)
                (0, library_1.reject)();
            const { code, token } = agent.createResetPasswordToken();
            const mailOptions = library_1.template.others.resetPasswordTemplate(agent.fullName, code);
            yield this.mail.viaNodemailer(Object.assign(Object.assign({}, mailOptions), { to: agent.email }));
            res.setHeader("Authorization", token);
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: `A code has been sent to ${(0, library_1.obscureEmail)(agent.email)}`,
            });
        });
        this.verifyPasswordResetCode = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const payload = req.body;
            const { data, error } = (0, library_1.verifyAuthorization)(req, "That code was valid for 15 minutes. Please try again.");
            if (error)
                library_1.sendError.unauthorizationError(error);
            const token = yield this.service.verifyPasswordResetCode(Object.assign(Object.assign({}, data), payload));
            res.setHeader("Authorization", token);
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: "You rock! Now, let's create you a new password.",
            });
        });
        /**
         * Handles request to resend code used to initiate resetting forgotten password
         * @route {GET} /api/v1/r/password/resend-code
         * @access public */
        this.resendPasswordResetCode = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { data, error } = (0, library_1.verifyAuthorization)(req);
            if (error)
                library_1.sendError.unauthorizationError(error);
            const agent = yield this.service.findByEmail(data.email);
            if (!agent)
                (0, library_1.reject)();
            const { code, token, email } = agent.createResetPasswordToken();
            const mailOptions = library_1.template.others.resetPasswordTemplate(agent.fullName, code);
            yield this.mail.viaNodemailer(Object.assign(Object.assign({}, mailOptions), { to: email }));
            res.setHeader("Authorization", token);
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: `A code has been sent to ${(0, library_1.obscureEmail)(email)}`,
            });
        });
        /**
         * Handles resetting forgotten password
         * @route {PUT} /api/v1/r/reset-password
         * @access public */
        this.resetPassword = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const payload = req.body;
            const { data, error } = (0, library_1.verifyAuthorization)(req);
            if (error)
                library_1.sendError.unauthorizationError(error);
            const agent = yield this.service.resetPassword(Object.assign(Object.assign({}, data), payload));
            const mailOptions = library_1.template.others.newPasswordSuccessTemplate(agent.fullName);
            yield this.mail.viaNodemailer(Object.assign(Object.assign({}, mailOptions), { to: agent.email }));
            res.setHeader("Authorization", agent.createAccessToken());
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: "Voila! Your password was changed successfully",
                data: { agent },
            });
        });
        this.getProfile = (req, res) => __awaiter(this, void 0, void 0, function* () {
            return res
                .status(http_status_codes_1.StatusCodes.OK)
                .json({ success: true, data: { agent: req.session.agent } });
        });
        this.setAddress = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const agent = req.session.agent;
            agent.addresses = req.body;
            agent.defaultAddress = false;
            yield agent.save();
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: "Your address has been updated",
                data: { agent },
            });
        });
        this.changePassword = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const payload = req.body;
            const agent = req.session.agent;
            const oldPasswordIsValid = yield agent.verifyPassword(payload.old_password);
            if (!oldPasswordIsValid)
                library_1.sendError.BadRequestError("Current password is incorrect");
            agent.password = payload.new_password;
            yield agent.save();
            return res
                .status(http_status_codes_1.StatusCodes.OK)
                .json({ success: true, message: "Password update successful" });
        });
        this.updateProfile = (req, res) => __awaiter(this, void 0, void 0, function* () {
            let payload = req.body;
            const file = req.files;
            const agent = req.session.agent;
            if (agent.status === "suspended")
                library_1.sendError.unauthorizationError("Your account has been suspended👊🚫! Please contact the admin.");
            const oldAvatarUrl = agent.avatarUrl;
            let avatarUrl = agent.avatarUrl;
            if (file &&
                (file === null || file === void 0 ? void 0 : file.avatar) &&
                Object.keys(file.avatar).length &&
                Object.values(file.avatar).length) {
                avatarUrl = yield (0, library_1.uploadImageToCloudinary)(file.avatar);
                // Delete rider's old profile avatar after successful profile update and image upload to save cloud storage
                if (avatarUrl !== oldAvatarUrl)
                    yield (0, library_1.deleteImageFromCloudinary)(oldAvatarUrl);
            }
            const updated_profile = yield (0, library_1.selectivelyUpdateAgentProfile)(agent, Object.assign(Object.assign({}, payload), { avatarUrl }));
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: "Profile updated successfully",
                data: { agent: updated_profile },
            });
        });
        /**
         * Controller to fetch all Agent.
         * @param {CustomRequest} req - Express CustomRequest object.
         * @param {import("express").Response} res - Express response object.
         */
        this.fetchAllRider = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { query } = req;
            const agents = yield this.service.getAllAgent(query);
            res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: "Companies and their riders fetched successfully",
                data: agents,
            });
        });
        this.service = service_1.agentService;
        this.model = model_1.Agent;
        this.mail = new library_1.Email();
    }
}
exports.AgentController = AgentController;
exports.agentController = new AgentController();
//# sourceMappingURL=index.js.map