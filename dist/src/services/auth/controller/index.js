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
exports.controller = void 0;
const http_status_codes_1 = require("http-status-codes");
const database_1 = require("../../company/database");
const database_2 = require("../../users/database");
const library_1 = require("../../../library");
const config_1 = require("../../../config");
class AuthController {
    constructor() {
        /**
         * Handles registration of the various accounts including `personal`, `company`, `admin`, and `vendor` accounts
         * @route {POST} /api/v1/auth/sign-up
         * @access public
         */
        this.signUp = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const payload = req.body;
            const refreshTokenExpiresIn = config_1.timeIn.hours[1];
            // Check for account types and make registrations based on it.
            switch (payload.account_type) {
                // COMPANY ACCOUNT REGISTRATION
                case config_1.accounts.COMPANY:
                    // step 1: create a new company account
                    const newCompanyAcc = yield this.services.companyAccService.createAccount(payload);
                    // step 2: create email verification token, and extract verification code, and email
                    const c_data = newCompanyAcc.createEmailVerificationToken();
                    this.session = newCompanyAcc;
                    this.token = c_data.token;
                    this.code = c_data.code;
                    break;
                // USER ACCOUNT REGISTRATION
                case config_1.accounts.PERSONAL:
                case config_1.accounts.VENDOR:
                case config_1.accounts.ADMIN:
                    // step 1: create a new personal account
                    const newUser = yield this.services.userService.createAccount(payload);
                    // step 2: create email verification token, and extract verification code, and email
                    const u_data = newUser.createEmailVerificationToken();
                    this.session = newUser;
                    this.code = u_data.code;
                    this.token = u_data.token;
                    break;
                default:
                    library_1.sendError.BadRequestError("Provided account type is not supported");
                    break;
            }
            if (this.session.account_type === config_1.accounts.COMPANY) {
                const mailOptions = library_1.template.company.emailVerificationCompanyTemplate(this.session.company_name, this.code);
                yield this.mail.viaNodemailer(Object.assign(Object.assign({}, mailOptions), { to: this.session.contact.email }));
            }
            else {
                const mailOptions = library_1.template.others.emailVerificationTemplate(this.session.fullName, this.code);
                yield this.mail.viaNodemailer(Object.assign(Object.assign({}, mailOptions), { to: this.session.email }));
            }
            res.setHeader("Authorization", this.token);
            return res.status(http_status_codes_1.StatusCodes.CREATED).json({
                success: true,
                message: `Registration successful. Verify your email with the code that was sent to ${(0, library_1.obscureEmail)(this.session.email || this.session.contact.email)}`,
            });
        });
        /**
         * Handles verification of email for `personal`, `company`, `admin`, and `vendor` account types after signup
         * @route {POST} /api/v1/auth/verify-email
         * @access public
         */
        this.verifyEmail = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { verification_code } = req.body;
            const { data, error } = (0, library_1.verifyAuthorization)(req, "That code was valid for 1 hour. Please try again.");
            if (error)
                library_1.sendError.unauthorizationError(error);
            switch (data.account_type) {
                case config_1.accounts.PERSONAL:
                case config_1.accounts.VENDOR:
                case config_1.accounts.ADMIN:
                    const u_doc = yield this.services.userService.authenticateEmail(Object.assign(Object.assign({}, data), { verification_code }));
                    this.token = u_doc.createAccessToken();
                    this.session = u_doc;
                    break;
                case config_1.accounts.COMPANY:
                    const c_doc = yield this.services.companyAccService.authenticateEmail(Object.assign(Object.assign({}, data), { verification_code }));
                    this.token = c_doc.createAccessToken();
                    this.session = c_doc;
                    break;
                default:
                    library_1.sendError.BadRequestError("Provided account type is not supported");
                    break;
            }
            res.setHeader("Authorization", this.token);
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: "Email verification successful",
                data: { user: this.session },
            });
        });
        /**
         * Handles user login for `personal`, `company`, `admin`, and `vendor` account types
         * @route {POST} /api/v1/auth/login
         * @access public
         */
        this.logIn = (req, res) => __awaiter(this, void 0, void 0, function* () {
            var _a;
            const payload = req.body;
            switch (payload.account_type) {
                case config_1.accounts.PERSONAL:
                case config_1.accounts.VENDOR:
                case config_1.accounts.ADMIN:
                    const u_doc = yield this.services.userService.authenticate(payload);
                    const accessTokenExpiresIn = u_doc.account_type === config_1.accounts.ADMIN ? config_1.timeIn.minutes[5] : null;
                    this.token = u_doc.createAccessToken(accessTokenExpiresIn);
                    this.session = u_doc;
                    break;
                case config_1.accounts.COMPANY:
                    const c_doc = yield this.services.companyAccService.authenticate(payload);
                    this.token = c_doc.createAccessToken();
                    this.session = c_doc;
                    break;
                default:
                    library_1.sendError.BadRequestError("Provided account type is not supported");
                    break;
            }
            // Check if email of user trying to login is verified. If it is not yet verified, mail them a verification code instead,else log them in.
            if (!this.session.verified_email) {
                const { code, email, token } = this.session.createEmailVerificationToken();
                if (this.session.account_type === config_1.accounts.COMPANY) {
                    const mailOptions = library_1.template.company.emailVerificationCompanyTemplate(this.session.company_name, code);
                    yield this.mail.viaNodemailer(Object.assign(Object.assign({}, mailOptions), { to: email }));
                }
                else {
                    const mailOptions = library_1.template.others.emailVerificationResendTemplate(this.session.fullName, code);
                    yield this.mail.viaNodemailer(Object.assign(Object.assign({}, mailOptions), { to: email }));
                }
                res.setHeader("Authorization", token);
                return res.status(http_status_codes_1.StatusCodes.FORBIDDEN).json({
                    success: false,
                    message: `Your email has not been verified. Use the code that was sent to ${(0, library_1.obscureEmail)(this.session.email || this.session.contact.email)}`,
                });
            }
            // set cookies, for web-based admin accounts
            if (((_a = this.session) === null || _a === void 0 ? void 0 : _a.account_type) === config_1.accounts.ADMIN) {
                const refreshTokenExpiresIn = config_1.timeIn.hours[1];
                const refresh_token = this.session.createAccessToken(refreshTokenExpiresIn);
                this.session.refresh_token = refresh_token;
                yield this.session.save();
                res.cookie("refresh_token", refresh_token, {
                    secure: true,
                    httpOnly: true,
                    sameSite: "none",
                    maxAge: refreshTokenExpiresIn,
                });
            }
            res.setHeader("Authorization", this.token);
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: "Login successful",
                data: { user: this.session },
            });
        });
        /**
         * Handles initialization of request to reset password for `personal`, `company`, `admin`, and `vendor` account types
         * @route {POST} /api/v1/auth/forgot-password
         * @access public
         */
        this.forgotPassword = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { email, account_type } = req.body;
            switch (account_type) {
                case config_1.accounts.PERSONAL:
                case config_1.accounts.VENDOR:
                case config_1.accounts.ADMIN:
                    const u_doc = yield this.services.userService.findByEmail(email);
                    const a_reset_data = u_doc.createResetPasswordToken();
                    this.session = u_doc;
                    this.code = a_reset_data.code;
                    this.token = a_reset_data.token;
                    break;
                case config_1.accounts.COMPANY:
                    const c_doc = yield this.services.companyAccService.findByEmail(email);
                    const c_reset_data = c_doc.createResetPasswordToken();
                    this.session = c_doc;
                    this.code = c_reset_data.code;
                    this.token = c_reset_data.token;
                    break;
                default:
                    library_1.sendError.BadRequestError("Provided account type is not supported");
                    break;
            }
            if (this.session.account_type === config_1.accounts.COMPANY) {
                const mailOptions = library_1.template.company.resetPasswordCompanyTemplate(this.code);
                yield this.mail.viaNodemailer(Object.assign(Object.assign({}, mailOptions), { to: this.session.contact.email }));
            }
            else {
                const mailOptions = library_1.template.others.resetPasswordTemplate(this.session.fullName, this.code);
                yield this.mail.viaNodemailer(Object.assign(Object.assign({}, mailOptions), { to: this.session.email }));
            }
            res.setHeader("Authorization", this.token);
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: `A code has been sent to ${(0, library_1.obscureEmail)(this.session.email || this.session.contact.email)}`,
            });
        });
        this.verifyPasswordResetCode = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const payload = req.body;
            const { data, error } = (0, library_1.verifyAuthorization)(req, "That code was valid for 15 minutes. Please try again.");
            if (error)
                library_1.sendError.unauthorizationError(error);
            switch (data.account_type) {
                case config_1.accounts.PERSONAL:
                case config_1.accounts.VENDOR:
                case config_1.accounts.ADMIN:
                    const u_token = yield this.services.userService.verifyPasswordResetCode(Object.assign(Object.assign({}, data), payload));
                    this.token = u_token;
                    break;
                case config_1.accounts.COMPANY:
                    const c_token = yield this.services.companyAccService.verifyPasswordResetCode(Object.assign(Object.assign({}, data), payload));
                    this.token = c_token;
                    break;
                default:
                    library_1.sendError.BadRequestError("Provided account type is not supported");
                    break;
            }
            res.setHeader("Authorization", this.token);
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: "You rock! Now, let's create you a new password.",
            });
        });
        /**
         * Handles resetting forgotten password
         * @route {PUT} /api/v1/auth/reset-password
         * @access public
         */
        this.resetPassword = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const payload = req.body;
            const { data, error } = (0, library_1.verifyAuthorization)(req);
            if (error)
                library_1.sendError.unauthorizationError(error);
            if (!data.userId)
                library_1.sendError.unauthorizationError();
            switch (data.account_type) {
                case config_1.accounts.PERSONAL:
                case config_1.accounts.VENDOR:
                case config_1.accounts.ADMIN:
                    const u_doc = yield this.services.userService.resetPassword(Object.assign(Object.assign({}, data), payload));
                    this.session = u_doc;
                    break;
                case config_1.accounts.COMPANY:
                    const c_doc = yield this.services.companyAccService.resetPassword(Object.assign(Object.assign({}, data), payload));
                    this.session = c_doc;
                    break;
                default:
                    library_1.sendError.BadRequestError("Provided account type is not supported");
                    break;
            }
            if (this.session.account_type === config_1.accounts.COMPANY) {
                const mailOptions = library_1.template.company.newPasswordSuccessCompanyTemplate(this.session.company_name);
                yield this.mail.viaNodemailer(Object.assign(Object.assign({}, mailOptions), { to: this.session.contact.email }));
            }
            else {
                const mailOptions = library_1.template.others.newPasswordSuccessTemplate(this.session.fullName);
                yield this.mail.viaNodemailer(Object.assign(Object.assign({}, mailOptions), { to: this.session.email }));
            }
            res.setHeader("Authorization", this.session.createAccessToken());
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: "Voila! Your password was changed successfully",
                data: { user: this.session },
            });
        });
        /**
         * Handles request to resend code used to initiate resetting forgotten password
         * @route {GET} /api/v1/auth/password/resend-code
         * @access public
         */
        this.resendPasswordResetCode = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { data, error } = (0, library_1.verifyAuthorization)(req);
            if (error)
                library_1.sendError.unauthorizationError(error);
            if (!data.email)
                library_1.sendError.unauthorizationError();
            switch (data.account_type) {
                case config_1.accounts.PERSONAL:
                case config_1.accounts.VENDOR:
                case config_1.accounts.ADMIN:
                    const u_doc = yield this.services.userService.findByEmail(data.email);
                    const u_reset_data = u_doc.createResetPasswordToken();
                    this.session = u_doc;
                    this.code = u_reset_data.code;
                    this.token = u_reset_data.token;
                    break;
                case config_1.accounts.COMPANY:
                    const c_doc = yield this.services.companyAccService.findByEmail(data.email);
                    const c_reset_data = c_doc.createResetPasswordToken();
                    this.session = c_doc;
                    this.code = c_reset_data.code;
                    this.token = c_reset_data.token;
                    break;
                default:
                    library_1.sendError.BadRequestError("Provided account type is not supported");
                    break;
            }
            if (this.session.account_type === config_1.accounts.COMPANY) {
                const mailOptions = library_1.template.company.resetPasswordCompanyTemplate(this.code);
                yield this.mail.viaNodemailer(Object.assign(Object.assign({}, mailOptions), { to: this.session.contact.email }));
            }
            else {
                const mailOptions = library_1.template.others.resetPasswordTemplate(this.session.fullName, this.code);
                yield this.mail.viaNodemailer(Object.assign(Object.assign({}, mailOptions), { to: this.session.email }));
            }
            res.setHeader("Authorization", this.token);
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: `A code has been sent to ${(0, library_1.obscureEmail)(this.session.email || this.session.contact.email)}`,
            });
        });
        /**
         * Handles request to resend email verification code
         * @route {GET} /api/v1/auth/email/resend-code
         * @access public
         */
        this.resendEmailVerificationCode = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { data, error } = (0, library_1.verifyAuthorization)(req);
            if (error)
                library_1.sendError.unauthorizationError(error);
            if (!data.email)
                library_1.sendError.unauthorizationError();
            switch (data.account_type) {
                case config_1.accounts.PERSONAL:
                case config_1.accounts.VENDOR:
                case config_1.accounts.ADMIN:
                    const u_doc = yield this.services.userService.findByEmail(data.email);
                    const u_reset_data = u_doc.createEmailVerificationToken();
                    this.session = u_doc;
                    this.code = u_reset_data.code;
                    this.token = u_reset_data.token;
                    break;
                case config_1.accounts.COMPANY:
                    const c_doc = yield this.services.companyAccService.findByEmail(data.email);
                    const c_reset_data = c_doc.createEmailVerificationToken();
                    this.session = c_doc;
                    this.code = c_reset_data.code;
                    this.token = c_reset_data.token;
                    break;
                default:
                    library_1.sendError.BadRequestError("Provided account type is not supported");
                    break;
            }
            if (this.session.account_type === config_1.accounts.COMPANY) {
                const mailOptions = library_1.template.company.emailVerificationCompanyTemplate(this.session.company_name, this.code);
                yield this.mail.viaNodemailer(Object.assign(Object.assign({}, mailOptions), { to: this.session.contact.email }));
            }
            else {
                const mailOptions = library_1.template.others.emailVerificationResendTemplate(this.session.fullName, this.code);
                yield this.mail.viaNodemailer(Object.assign(Object.assign({}, mailOptions), { to: this.session.email }));
            }
            res.setHeader("Authorization", this.token);
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: `A code has been sent to ${(0, library_1.obscureEmail)(this.session.email || this.session.contact.email)}`,
            });
        });
        this.services = {
            companyAccService: database_1.companyAccService,
            userService: database_2.userService,
        };
        this.mail = new library_1.Email();
        this.token = null;
        this.code = null;
        this.session = null;
    }
}
/** Auth route handlers */
exports.controller = new AuthController();
//# sourceMappingURL=index.js.map