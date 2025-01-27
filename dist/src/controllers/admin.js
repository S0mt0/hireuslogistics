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
exports.removeCompany = exports.getCompany = exports.getAllCompanies = exports.addCompany = exports.removeRider = exports.getRider = exports.updateRider = exports.getAllRiders = exports.addRider = exports.resendEmailVerificationCode = exports.resendPasswordResetCode = exports.resetPassword = exports.verifyPasswordResetCode = exports.forgotPassword = exports.logIn = exports.verifyEmail = exports.signUp = void 0;
const http_status_codes_1 = require("http-status-codes");
const database_1 = require("../services/users/database");
const config_1 = require("../config");
const library_1 = require("../library");
const database_2 = require("../services/rider/database");
const database_3 = require("../services/company/database");
const mail = new library_1.Email();
const signUp = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    let payload = req.body;
    const allowed_admins_list = config_1.envs.adminList();
    const accountExists = yield database_1.User.findOne({
        email: payload === null || payload === void 0 ? void 0 : payload.email,
    });
    if (accountExists)
        library_1.sendError.duplicateRequestError("Email already in use. Please log in, or try again.");
    if (allowed_admins_list.includes(payload.email)) {
        payload = Object.assign(Object.assign({}, payload), { roles: [
                config_1.userRoles.ADMIN,
                config_1.userRoles.SUPER_ADMIN,
                config_1.userRoles.USER,
                config_1.userRoles.MANAGER,
            ], account_type: config_1.accounts.ADMIN });
    }
    else {
        payload = Object.assign(Object.assign({}, payload), { roles: [config_1.userRoles.AGENT, config_1.userRoles.USER], account_type: config_1.accounts.AGENT });
    }
    const user = yield database_1.User.create(payload);
    const { code, email, token } = user.createEmailVerificationToken();
    const mailOptions = library_1.template.others.emailVerificationTemplate(user.fullName, code);
    yield mail.viaNodemailer(Object.assign(Object.assign({}, mailOptions), { to: email }));
    res.setHeader("Authorization", token);
    res.status(http_status_codes_1.StatusCodes.CREATED).json({
        success: true,
        message: `Registration successful. Verify your email with the code that was sent to ${(0, library_1.obscureEmail)(email)}`,
    });
});
exports.signUp = signUp;
const verifyEmail = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { verification_code } = req.body;
    const { data, error } = (0, library_1.verifyAuthorization)(req, "That code was valid for 1 hour. Please try again.");
    if (error)
        library_1.sendError.unauthorizationError(error);
    const user = yield database_1.userService.authenticateEmail(Object.assign(Object.assign({}, data), { verification_code }));
    res.setHeader("Authorization", user.createAccessToken());
    return res.status(http_status_codes_1.StatusCodes.OK).json({
        success: true,
        message: "Email verification successful",
        data: { user },
    });
});
exports.verifyEmail = verifyEmail;
const logIn = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const payload = req.body;
    const user = yield database_1.userService.authenticate(payload);
    const accessTokenExpiresIn = config_1.timeIn.minutes[5];
    const accessToken = user.createAccessToken(accessTokenExpiresIn);
    // Check if email of user trying to login is verified. If it is not yet verified, mail them a verification code instead,else log them in.
    if (!user.verified_email) {
        const { code, email, token } = user.createEmailVerificationToken();
        const mailOptions = library_1.template.others.emailVerificationTemplate(user.fullName, code);
        yield mail.viaNodemailer(Object.assign(Object.assign({}, mailOptions), { to: email }));
        res.setHeader("Authorization", token);
        return res.status(http_status_codes_1.StatusCodes.FORBIDDEN).json({
            success: false,
            message: `Your email has not been verified. Use the code that was sent to ${(0, library_1.obscureEmail)(email)}`,
        });
    }
    const refreshTokenExpiresIn = config_1.timeIn.hours[1];
    const refresh_token = user.createAccessToken(refreshTokenExpiresIn);
    user.refresh_token = refresh_token;
    yield user.save();
    res.cookie("refresh_token", refresh_token, {
        secure: true,
        httpOnly: true,
        sameSite: "none",
        maxAge: refreshTokenExpiresIn,
    });
    res.setHeader("Authorization", accessToken);
    return res.status(http_status_codes_1.StatusCodes.OK).json({
        success: true,
        message: "Login successful",
        data: { user: user },
    });
});
exports.logIn = logIn;
const forgotPassword = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { email } = req.body;
    const user = yield database_1.User.findOne({ email });
    const { code, token } = user.createResetPasswordToken();
    const mailOptions = library_1.template.others.resetPasswordTemplate(user.fullName, code);
    yield mail.viaNodemailer(Object.assign(Object.assign({}, mailOptions), { to: user.email }));
    res.setHeader("Authorization", token);
    return res.status(http_status_codes_1.StatusCodes.OK).json({
        success: true,
        message: `A code has been sent to ${(0, library_1.obscureEmail)(user.email)}`,
    });
});
exports.forgotPassword = forgotPassword;
const verifyPasswordResetCode = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const payload = req.body;
    const { data, error } = (0, library_1.verifyAuthorization)(req, "That code was valid for 15 minutes. Please try again.");
    if (error)
        library_1.sendError.unauthorizationError(error);
    const token = yield database_1.userService.verifyPasswordResetCode(Object.assign(Object.assign({}, data), payload));
    res.setHeader("Authorization", token);
    return res.status(http_status_codes_1.StatusCodes.OK).json({
        success: true,
        message: "You rock! Now, let's create you a new password.",
    });
});
exports.verifyPasswordResetCode = verifyPasswordResetCode;
/**
 * Handles resetting forgotten password
 * @route {PUT} /api/v1/auth/reset-password
 */
const resetPassword = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const payload = req.body;
    const { data, error } = (0, library_1.verifyAuthorization)(req);
    if (error)
        library_1.sendError.unauthorizationError(error);
    if (!data.userId)
        library_1.sendError.unauthorizationError();
    const user = yield database_1.userService.resetPassword(Object.assign(Object.assign({}, data), payload));
    const mailOptions = library_1.template.others.newPasswordSuccessTemplate(user.fullName);
    yield mail.viaNodemailer(Object.assign(Object.assign({}, mailOptions), { to: user.email }));
    res.setHeader("Authorization", user.createAccessToken());
    return res.status(http_status_codes_1.StatusCodes.OK).json({
        success: true,
        message: "Voila! Your password was changed successfully",
        data: { user },
    });
});
exports.resetPassword = resetPassword;
/**
 * Handles request to resend code used to initiate resetting forgotten password
 * @route {GET} /api/v1/auth/password/resend-code
 */
const resendPasswordResetCode = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { data, error } = (0, library_1.verifyAuthorization)(req);
    if (error)
        library_1.sendError.unauthorizationError(error);
    if (!data.email)
        library_1.sendError.unauthorizationError();
    const user = yield database_1.User.findOne({ email: data.email });
    const { token, code, email } = user.createResetPasswordToken();
    const mailOptions = library_1.template.others.resetPasswordTemplate(user.fullName, code);
    yield mail.viaNodemailer(Object.assign(Object.assign({}, mailOptions), { to: user.email }));
    res.setHeader("Authorization", token);
    return res.status(http_status_codes_1.StatusCodes.OK).json({
        success: true,
        message: `A code has been sent to ${(0, library_1.obscureEmail)(email)}`,
    });
});
exports.resendPasswordResetCode = resendPasswordResetCode;
/**
 * Handles request to resend email verification code
 * @route {GET} /api/v1/auth/email/resend-code
 */
const resendEmailVerificationCode = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { data, error } = (0, library_1.verifyAuthorization)(req);
    if (error)
        library_1.sendError.unauthorizationError(error);
    if (!data.email)
        library_1.sendError.unauthorizationError();
    const user = yield database_1.User.findOne({ user: data.email });
    const { code, token, email } = user.createEmailVerificationToken();
    const mailOptions = library_1.template.others.emailVerificationResendTemplate(user.fullName, code);
    yield mail.viaNodemailer(Object.assign(Object.assign({}, mailOptions), { to: user.email }));
    res.setHeader("Authorization", token);
    return res.status(http_status_codes_1.StatusCodes.OK).json({
        success: true,
        message: `A code has been sent to ${(0, library_1.obscureEmail)(email)}`,
    });
});
exports.resendEmailVerificationCode = resendEmailVerificationCode;
/**
 * Handles request to regiter a new rider by an admin or an agent
 * @route {POST} /api/v1/a/riders
 */
const addRider = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const payload = req.body;
    const agent = req.session.user;
    const accountExists = yield database_2.Rider.findOne({
        email: payload === null || payload === void 0 ? void 0 : payload.email,
    });
    if (accountExists)
        library_1.sendError.duplicateRequestError("Email already in use, try another one.");
    const company = yield database_3.CompanyAccount.findOne({
        company_id: payload.company_id,
    });
    if (!company)
        library_1.sendError.notfoundError("The company with which you are trying to register this rider was not found.");
    const rider = yield database_2.Rider.create(Object.assign(Object.assign({}, payload), { company: company._id, company_id: company.company_id, password: payload.plate_number, referrer: agent.referrer_code }));
    const { code, token, email } = rider.createEmailVerificationToken();
    const mailOptions = library_1.template.others.emailVerificationTemplate(rider.fullName, code);
    yield mail.viaNodemailer(Object.assign(Object.assign({}, mailOptions), { to: rider.email }));
    res.setHeader("Authorization", token);
    return res.status(http_status_codes_1.StatusCodes.OK).json({
        success: true,
        message: `Booyah! You have just added one new rider! Activate their account using the code that was sent to ${(0, library_1.obscureEmail)(email)}`,
    });
});
exports.addRider = addRider;
/**
 * Returns all riders registered by an agent if session is an agent, and returns the entire rider documents if session is an admin
 * @route {GET} /api/v1/a/riders
 */
const getAllRiders = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const query = req.query;
    const { sort, status } = query;
    const user = req.session.user;
    if ((query === null || query === void 0 ? void 0 : query.page) < 1 || (query === null || query === void 0 ? void 0 : query.limit) < 1)
        library_1.sendError.BadRequestError("'limit' or 'page' query params must be positive numbers");
    let filterQuery = {};
    if (user.account_type === config_1.accounts.AGENT) {
        filterQuery = Object.assign(Object.assign({}, filterQuery), { referrer: user.referrer_code });
    }
    let result = database_2.Rider.find(filterQuery);
    // sorting
    if (sort) {
        const sortList = sort.split(",").join(" ");
        result = result.sort(sortList);
    }
    else {
        result = result.sort("-createdAt"); // By default, shipments will be sorted by time of creation in descending order
    }
    // select fields
    result = result.select("fullName avatarUrl status email phone first_name last_name presence rider_id -_id");
    // pagination
    const page = Number(query === null || query === void 0 ? void 0 : query.page) || 1;
    const limit = Number(query === null || query === void 0 ? void 0 : query.limit) || 10;
    const skip = (page - 1) * limit;
    result = result.skip(skip).limit(limit); // By default, only the first page of 10 documents will be returned
    const riders = yield result;
    const totalDocsInDB = yield database_2.Rider.countDocuments(filterQuery);
    return res.status(status.OK).json({
        success: true,
        data: {
            metadata: { totalDocsInDB, nbHits: riders.length, page, limit },
            riders,
        },
    });
});
exports.getAllRiders = getAllRiders;
const updateRider = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { riderId } = req.params;
    if (!riderId)
        library_1.sendError.BadRequestError("Missing rider ID");
    const file = req.files;
    const user = req.session.user;
    let payload = req.body;
    if (user.account_type !== config_1.accounts.ADMIN && user.status === "suspended")
        library_1.sendError.unauthorizationError("Your account has been suspended👊🚫! Please contact the admin.");
    let filterQuery = { rider_id: riderId };
    if (user.account_type === config_1.accounts.AGENT) {
        filterQuery = Object.assign(Object.assign({}, filterQuery), { referrer: user.referrer_code });
    }
    const rider = yield database_2.Rider.findOne(filterQuery);
    if (!rider)
        library_1.sendError.notfoundError("That rider does not exist in our database, please try again.");
    const oldAvatarUrl = rider.avatarUrl;
    let avatarUrl = rider.avatarUrl;
    if (file &&
        (file === null || file === void 0 ? void 0 : file.avatar) &&
        Object.keys(file.avatar).length &&
        Object.values(file.avatar).length) {
        avatarUrl = yield (0, library_1.uploadImageToCloudinary)(file.avatar);
        // Delete rider's old profile avatar after successful profile update and image upload to save cloud storage
        if (avatarUrl !== oldAvatarUrl)
            yield (0, library_1.deleteImageFromCloudinary)(oldAvatarUrl);
    }
    const updated_profile = yield (0, library_1.selectivelyUpdateRiderProfile)(rider, Object.assign(Object.assign({}, payload), { avatarUrl }));
    return res.status(http_status_codes_1.StatusCodes.OK).json({
        success: true,
        message: "Profile updated successfully",
        data: { rider: updated_profile },
    });
});
exports.updateRider = updateRider;
const getRider = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { riderId } = req.params;
    if (!riderId)
        library_1.sendError.BadRequestError("Missing rider ID");
    const user = req.session.user;
    if (user.account_type !== config_1.accounts.ADMIN && user.status === "suspended")
        library_1.sendError.unauthorizationError("Your account has been suspended👊🚫! Please contact the admin.");
    let filterQuery = { rider_id: riderId };
    if (user.account_type === config_1.accounts.AGENT) {
        filterQuery = Object.assign(Object.assign({}, filterQuery), { referrer: user.referrer_code });
    }
    let result = database_2.Rider.findOne(filterQuery);
    if (user.account_type === config_1.accounts.AGENT) {
        // select fields
        result = result.select("fullName first_name last_name email phone avatarUrl bio rider_id company_id bike_brand plate_number referrer guarantor company status presence engaged gender verified_email -_id");
    }
    const rider = yield result;
    return res.status(http_status_codes_1.StatusCodes.OK).json({
        success: true,
        data: {
            rider,
        },
    });
});
exports.getRider = getRider;
const removeRider = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    const { riderId } = req.params;
    if (!riderId)
        library_1.sendError.BadRequestError("Missing rider ID");
    const user = req.session.user;
    if (user.account_type !== config_1.accounts.ADMIN && user.status === "suspended")
        library_1.sendError.unauthorizationError("Your account has been suspended👊🚫! Please contact the admin.");
    let filterQuery = { rider_id: riderId };
    if (user.account_type === config_1.accounts.AGENT) {
        filterQuery = Object.assign(Object.assign({}, filterQuery), { referrer: user.referrer_code });
    }
    const rider = yield database_2.Rider.findOneAndDelete(filterQuery);
    if (!rider)
        library_1.sendError.serverError(`Error deleting rider`);
    return res.status(http_status_codes_1.StatusCodes.OK).json({
        success: true,
        message: `Rider ${(_b = (_a = rider === null || rider === void 0 ? void 0 : rider.value) === null || _a === void 0 ? void 0 : _a.rider_id) !== null && _b !== void 0 ? _b : ""} deleted successfully`,
    });
});
exports.removeRider = removeRider;
// company section
/**
 * Handles request to regiter a new rider by an admin or an agent
 * @route {POST} /api/v1/a/company
 */
const addCompany = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _c;
    const payload = req.body;
    const agent = req.session.user;
    const companyNameExists = yield database_3.CompanyAccount.findByCompanyName(payload.company_name);
    if (companyNameExists)
        library_1.sendError.duplicateRequestError("An account with that company name already exists. Please log in, or try again.");
    const companyEmailExists = yield database_3.CompanyAccount.findByEmail((_c = payload.contact) === null || _c === void 0 ? void 0 : _c.email);
    if (companyEmailExists)
        library_1.sendError.duplicateRequestError("An account already exists for that email. Please log in, or try again.");
    const company = yield database_3.CompanyAccount.create(Object.assign(Object.assign({}, payload), { referrer: agent.referrer_code }));
    const { code, token, email } = company.createEmailVerificationToken();
    const mailOptions = library_1.template.company.emailVerificationCompanyTemplate(company.company_name, code);
    yield mail.viaNodemailer(Object.assign(Object.assign({}, mailOptions), { to: company.contact.email }));
    res.setHeader("Authorization", token);
    return res.status(http_status_codes_1.StatusCodes.OK).json({
        success: true,
        message: `Booyah! You have just added one new company! Activate their account using the code that was sent to ${(0, library_1.obscureEmail)(email)}`,
    });
});
exports.addCompany = addCompany;
const getAllCompanies = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const query = req.query;
    const { sort, status } = query;
    const user = req.session.user;
    if ((query === null || query === void 0 ? void 0 : query.page) < 1 || (query === null || query === void 0 ? void 0 : query.limit) < 1)
        library_1.sendError.BadRequestError("'limit' or 'page' query params must be positive numbers");
    let filterQuery = {};
    if (user.account_type === config_1.accounts.AGENT) {
        filterQuery = Object.assign(Object.assign({}, filterQuery), { referrer: user.referrer_code });
    }
    let result = database_3.CompanyAccount.find(filterQuery);
    // sorting
    if (sort) {
        const sortList = sort.split(",").join(" ");
        result = result.sort(sortList);
    }
    else {
        result = result.sort("-createdAt"); // By default, shipments will be sorted by time of creation in descending order
    }
    // select fields
    result = result.select("company_name company_id logoUrl contact.email -_id");
    // pagination
    const page = Number(query === null || query === void 0 ? void 0 : query.page) || 1;
    const limit = Number(query === null || query === void 0 ? void 0 : query.limit) || 10;
    const skip = (page - 1) * limit;
    result = result.skip(skip).limit(limit); // By default, only the first page of 10 documents will be returned
    const companies = yield result;
    const totalDocsInDB = yield database_3.CompanyAccount.countDocuments(filterQuery);
    return res.status(status.OK).json({
        success: true,
        data: {
            metadata: { totalDocsInDB, nbHits: companies.length, page, limit },
            companies,
        },
    });
});
exports.getAllCompanies = getAllCompanies;
const getCompany = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { companyId } = req.params;
    if (!companyId)
        library_1.sendError.BadRequestError("Missing company ID");
    const user = req.session.user;
    if (user.account_type !== config_1.accounts.ADMIN && user.status === "suspended")
        library_1.sendError.unauthorizationError("Your account has been suspended👊🚫! Please contact the admin.");
    let filterQuery = { company_id: companyId };
    if (user.account_type === config_1.accounts.AGENT) {
        filterQuery = Object.assign(Object.assign({}, filterQuery), { referrer: user.referrer_code });
    }
    let result = database_3.CompanyAccount.findOne(filterQuery);
    if (user.account_type === config_1.accounts.AGENT) {
        // select fields
        result = result.select("company_name company_id contact logoUrl about status verified_email -_id");
    }
    const company = yield result;
    return res.status(http_status_codes_1.StatusCodes.OK).json({
        success: true,
        data: {
            company,
        },
    });
});
exports.getCompany = getCompany;
const removeCompany = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _d, _e;
    const { companyId } = req.params;
    if (!companyId)
        library_1.sendError.BadRequestError("Missing company ID");
    const user = req.session.user;
    if (user.account_type !== config_1.accounts.ADMIN)
        library_1.sendError.unauthorizationError("Unauthorized! Please contact admin👷‍♂️");
    const company = yield database_3.CompanyAccount.findOneAndDelete({
        company_id: companyId,
    });
    if (!company)
        library_1.sendError.serverError(`Error deleting company`);
    return res.status(http_status_codes_1.StatusCodes.OK).json({
        success: true,
        message: `"${(_e = (_d = company === null || company === void 0 ? void 0 : company.value) === null || _d === void 0 ? void 0 : _d.company_name) !== null && _e !== void 0 ? _e : ""}" was deleted successfully`,
    });
});
exports.removeCompany = removeCompany;
//# sourceMappingURL=admin.js.map