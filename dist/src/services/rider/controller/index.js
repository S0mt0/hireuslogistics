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
exports.controller = exports.RiderController = void 0;
const http_status_codes_1 = require("http-status-codes");
const library_1 = require("./../../../library");
const service_1 = require("../database/service");
const model_1 = require("../database/model");
const config_1 = require("../../../config");
const transactions_1 = require("../../../models/transactions");
class RiderController {
    constructor() {
        this.db = "Rider";
        /**
         * @route {POST} /api/v1/c/r/register
         * @access public */
        this.register = (req, res) => __awaiter(this, void 0, void 0, function* () {
            var _a;
            const rider = yield this.service.createAccount(req.body, req.session.company);
            yield this.mail.send({
                to: rider.email,
                subject: "Welcome to HireUs Logistics",
                context: {
                    password: rider.plate_number,
                    fullName: rider.fullName,
                    // `company_name` as a property is accessible because it's been autopopulated from the rider's schema definition
                    company: (_a = rider.company) === null || _a === void 0 ? void 0 : _a.company_name,
                    riderId: rider.rider_id,
                    baseUrl: config_1.envs.baseUrl,
                    email: rider.email,
                },
                template: "rider-onboarding",
            });
            res.setHeader("Authorization", rider.createAccessToken());
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: "Email verification successful. Check your inbox for more details.",
                data: { rider },
            });
        });
        /**
         * @route {POST} /api/v1/r/verify-email
         * @access public */
        // public verifyEmail = async (req: CustomRequest, res: Response) => {
        //   const { verification_code } = req.body;
        //   const { data, error } = verifyAuthorization(
        //     req,
        //     "That code was valid for 1 hour. Please try again."
        //   );
        //   if (error) sendError.unauthorizationError(error);
        //   const rider = await this.service.findByEmail(data?.email);
        //   if (!rider) reject();
        //   if (rider.verified_email)
        //     return res.status(status.OK).json({
        //       success: true,
        //       message: "This email has been verified.",
        //     });
        //   if (verification_code.toString() !== data?.code.toString())
        //     sendError.BadRequestError("Oops! That code was not a match, try again.");
        //   rider.verified_email = true;
        //   await rider.save();
        //   await this.mail.send({
        //     to: rider.email,
        //     subject: "Welcome to HireUs Logistics",
        //     context: {
        //       password: rider.plate_number,
        //       fullName: rider.fullName,
        //       // `company_name` as a property is accessible because it's been autopopulated from the rider's schema definition
        //       company: (rider.company as any)?.company_name,
        //       riderId: rider.rider_id,
        //       baseUrl: envs.baseUrl,
        //       email: rider.email,
        //     },
        //     template: "rider-onboarding",
        //   });
        //   res.setHeader("Authorization", rider.createAccessToken());
        //   return res.status(status.OK).json({
        //     success: true,
        //     message:
        //       "Email verification successful. Check your inbox for more details.",
        //     data: { rider },
        //   });
        // };
        /**
         * @route {POST} /api/v1/r/login
         * @access public */
        this.logIn = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const rider = yield this.service.authenticate(req.body);
            // Check if email of user trying to login is verified. If it is not yet verified, mail them a verification code instead,else log them in.
            if (!rider.verified_email) {
                const { code, email, token } = rider.createEmailVerificationToken();
                const mailOptions = library_1.template.others.emailVerificationResendTemplate(rider.fullName, code);
                yield this.mail.viaNodemailer(Object.assign(Object.assign({}, mailOptions), { to: email }));
                res.setHeader("Authorization", token);
                return library_1.sendError.unauthorizationError("Please verify your account. A code was just sent to your email.");
            }
            res.setHeader("Authorization", rider.createAccessToken());
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: "Login successful",
                data: { rider },
            });
        });
        /**
         * Handles initialization of request to reset password
         * @route {POST} /api/v1/r/forgot-password
         * @access public */
        this.forgotPassword = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { email } = req.body;
            const rider = yield this.service.findByEmail(email);
            if (!rider)
                (0, library_1.reject)();
            const { code, token } = rider.createResetPasswordToken();
            const mailOptions = library_1.template.others.resetPasswordTemplate(rider.fullName, code);
            yield this.mail.viaNodemailer(Object.assign(Object.assign({}, mailOptions), { to: rider.email }));
            res.setHeader("Authorization", token);
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: `A code has been sent to ${(0, library_1.obscureEmail)(rider.email)}`,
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
         * Handles resetting forgotten password
         * @route {PUT} /api/v1/r/reset-password
         * @access public */
        this.resetPassword = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const payload = req.body;
            const { data, error } = (0, library_1.verifyAuthorization)(req);
            if (error)
                library_1.sendError.unauthorizationError(error);
            const rider = yield this.service.resetPassword(Object.assign(Object.assign({}, data), payload));
            const mailOptions = library_1.template.others.newPasswordSuccessTemplate(rider.fullName);
            yield this.mail.viaNodemailer(Object.assign(Object.assign({}, mailOptions), { to: rider.email }));
            res.setHeader("Authorization", rider.createAccessToken());
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: "Voila! Your password was changed successfully",
                data: { rider },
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
            const rider = yield this.service.findByEmail(data.email);
            if (!rider)
                (0, library_1.reject)();
            const { code, token, email } = rider.createResetPasswordToken();
            const mailOptions = library_1.template.others.resetPasswordTemplate(rider.fullName, code);
            yield this.mail.viaNodemailer(Object.assign(Object.assign({}, mailOptions), { to: email }));
            res.setHeader("Authorization", token);
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: `A code has been sent to ${(0, library_1.obscureEmail)(email)}`,
            });
        });
        /**
         * Handles request to resend email verification code
         * @route {GET} /api/v1/r/email/resend-code
         * @access public
         */
        // public resendEmailVerificationCode = async (
        //   req: CustomRequest,
        //   res: Response
        // ) => {
        //   const { data, error } = verifyAuthorization(req);
        //   if (error) sendError.unauthorizationError(error);
        //   const rider = await this.service.findByEmail(data?.email);
        //   if (!rider) reject();
        //   const { code, token, email } = rider.createEmailVerificationToken();
        //   const mailOptions = template.others.emailVerificationResendTemplate(
        //     rider.fullName,
        //     code
        //   );
        //   await this.mail.viaNodemailer({
        //     ...mailOptions,
        //     to: email,
        //   });
        //   res.setHeader("Authorization", token);
        //   return res.status(status.OK).json({
        //     success: true,
        //     message: `A code has been sent to ${obscureEmail(email)}`,
        //   });
        // };
        this.getProfile = (req, res) => __awaiter(this, void 0, void 0, function* () {
            return res
                .status(http_status_codes_1.StatusCodes.OK)
                .json({ success: true, data: { rider: req.session.rider } });
        });
        this.changePassword = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const payload = req.body;
            const user = req.session.rider;
            const oldPasswordIsValid = yield user.verifyPassword(payload.old_password);
            if (!oldPasswordIsValid)
                library_1.sendError.BadRequestError("Current password is incorrect");
            user.password = payload.new_password;
            yield user.save();
            return res
                .status(http_status_codes_1.StatusCodes.OK)
                .json({ success: true, message: "Password update successful" });
        });
        this.setAddress = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const rider = req.session.rider;
            rider.address = req.body;
            rider.defaultAddress = false;
            yield rider.save();
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: "Your address has been updated",
                data: { rider },
            });
        });
        this.updateProfile = (req, res) => __awaiter(this, void 0, void 0, function* () {
            let payload = req.body;
            const file = req.files;
            const rider = req.session.rider;
            if (rider.status === "suspended")
                library_1.sendError.unauthorizationError("Your account has been suspended👊🚫! Please contact the admin.");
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
        /**
         * Handles request to report a rider
         * @route {POST} /api/v1/r/report-rider
         * @access protected
         */
        this.reportRider = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { userId } = req.user;
            (0, library_1.validateObjectId)(req.body.riderId);
            const shipments = yield this.service.shipmentModel.find({
                createdBy: userId,
                rider: req.body.riderId,
            });
            if (!shipments.length)
                library_1.sendError.BadRequestError("You can only report a rider that was assigned to your shipment.");
            yield this.service.addReport(Object.assign(Object.assign({}, req.body), { reportedBy: userId }));
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: "Success",
            });
        });
        /**
         * Handles request to fetch all shipment (5-6 km) within a rider's location
         * @route {POST} /api/v1/r/shipments/get-shipments-within
         * @access protected
         */
        this.getNearbyPendingShipments = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const query = req.query;
            const rider = req.session.rider;
            const { shipments, page } = yield this.service.getShipmentsWithin({
                query,
                rider,
            });
            let message = "Success";
            if (shipments.length)
                message = "Here are all the shipments closest to you.";
            if (!shipments.length && page <= 1)
                message =
                    "Hey champ, currently there are no shipments close to you. Please check back again soon.";
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message,
                data: { nbHits: shipments.length, shipments },
            });
        });
        /**
       * Handles request to fetch all riders (within a specified radius) near a location.
       * @route {POST} /api/v1/r/riders/get-nearby-riders
       * @access protected
       */
        this.getNearbyRiders = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const query = req.query;
            const user = req.session.user;
            const { riders, page } = yield this.service.getNearbyRiders({
                query,
                user,
            });
            let message = "Success";
            if (!riders.length && page <= 1)
                message =
                    "Currently, there are no riders close to your location. Please check back later.";
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message,
                data: { nbHits: riders.length, riders },
            });
        });
        /**
         * Get rider's shipments history
         * @route {POST} /api/v1/r/shipments/history
         * @access protected
         */
        this.getAllShipmentHistory = (req, res) => __awaiter(this, void 0, void 0, function* () {
            var _b;
            const query = req.query;
            const riderId = (_b = req.user) === null || _b === void 0 ? void 0 : _b.userId;
            const result = yield this.service.getAllHistory({
                query,
                riderId,
            });
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: "success",
                data: result,
            });
        });
        /**
         * Get rider's shipments history
         * @route {POST} /api/v1/r/shipments/history/:shipmentId
         * @access protected
         */
        this.getSingleShipmentHistory = (req, res) => __awaiter(this, void 0, void 0, function* () {
            var _c;
            const { shipmentId } = req.params;
            const riderId = (_c = req.user) === null || _c === void 0 ? void 0 : _c.userId;
            if (!shipmentId)
                library_1.sendError.BadRequestError("Missing shipment Id");
            (0, library_1.validateObjectId)(shipmentId);
            const shipment = yield this.service.getSingleHistory({
                riderId,
                shipmentId,
            });
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: "success",
                data: { shipment },
            });
        });
        /**
         * Summary of rider's activites
         * @route {POST} /api/v1/r/insight
         * @access protected
         */
        this.lookupInsight = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const rider = req.session.rider;
            const query = req.query;
            const insight = yield this.service.lookupRider(rider._id, query);
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                data: insight,
            });
        });
        /**
         * @payload {status, tx_ref, transaction_id}
         */
        this.handlePaymentCallBack = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { status, tx_ref, transaction_id } = req.body;
            const rider = req.session.rider;
            if (status === "successful" || status === "completed") {
                const transactionDetails = yield transactions_1.Transaction.findOne({
                    ref: tx_ref,
                });
                if (!transactionDetails)
                    library_1.sendError.notfoundError("This transaction was not found");
                if (transactionDetails.status)
                    library_1.sendError.duplicateRequestError("This transaction has already been approved");
                const response = yield (0, library_1.verifyFlwPayment)(transaction_id);
                if (response.data.status === "successful" &&
                    response.data.amount === +transactionDetails.amount &&
                    response.data.currency === "NGN") {
                    //   Send rider a confirmation email
                    transactionDetails.status = true;
                    transactionDetails.transaction_id = transaction_id;
                    yield transactionDetails.save();
                    rider.outstanding_commision -= response.data.amount;
                    yield rider.save();
                    return res.status(200).json({
                        success: "true",
                        message: "Transaction successful",
                        data: { rider, transaction: transactionDetails },
                    });
                }
                else {
                    // Inform the rider their payment was unsuccessful
                    library_1.sendError.BadRequestError("This transaction could not be verified, try again.");
                }
            }
            return res.status(500).json({
                success: false,
                message: "Something went wrong, try again later.",
            });
        });
        /**
         * Handles request to accept a pending shipment
         * @route {POST} /api/v1/r/shipments/:shipmentId/accept
         * @access protected
         */
        this.acceptShipment = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { shipmentId } = req.params;
            const rider = req.session.rider;
            if (!shipmentId)
                library_1.sendError.BadRequestError("Missing shipment Id");
            (0, library_1.validateObjectId)(shipmentId);
            const shipment = yield this.service.acceptShipment({
                rider,
                shipmentId,
            });
            rider.engaged = true;
            yield rider.save();
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: `Shipment #${shipment.tracking_number} accepted. Update shipment status to 'Ongoing' as soon as package gets picked up from the pickup location.`,
                data: { shipment, rider },
            });
        });
        /**
         * Updates the shipment status
         * @route {POST} /api/v1/r/shipments/:shipmentId/update-status
         * @access protected
         */
        this.setShipmentStatus = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { shipmentId } = req.params;
            const rider = req.session.rider;
            if (!shipmentId)
                library_1.sendError.BadRequestError("Missing shipment ID");
            (0, library_1.validateObjectId)(shipmentId);
            const shipment = yield this.service.updateStatus({
                rider,
                shipmentId,
                data: req.body,
            });
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: `Success`,
                data: { shipment, rider },
            });
        });
        this.service = service_1.riderService;
        this.model = model_1.Rider;
        this.mail = new library_1.Email();
    }
    initiatePayment(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            const rider = req.session.rider;
            const { redirect_url } = req.query;
            if (!redirect_url)
                library_1.sendError.BadRequestError("No redirect_url provided!");
            const tx_ref = (0, library_1.generateId)(6);
            const payload = {
                tx_ref,
                redirect_url: redirect_url,
                amount: rider.outstanding_commision.toString(),
                customer: {
                    email: rider.email,
                    name: `${rider.fullName}`,
                    phonenumber: `${rider.phone}`,
                },
                payload_hash: "",
                meta: {
                    consumer_id: rider.id,
                },
                customizations: {
                    logo: "https://res.cloudinary.com/doszbexiw/image/upload/v1721584228/hireus-logistics/0317C5DF-7F2A-49B2-91F9-766CB87042B9_ipc23w.jpg",
                    title: "HireUs Logistics",
                },
                payment_options: "card banktransfer nqr account",
                currency: "NGN",
            };
            const paymentUrl = yield (0, library_1.initiateFlwPayment)(payload);
            yield transactions_1.Transaction.create({
                type: "rider-payment",
                customer_id: rider.id,
                amount: rider.outstanding_commision.toString(),
                ref: tx_ref,
            });
            res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: "Redirect to the provided url to complete checkout",
                data: { paymentUrl },
            });
        });
    }
}
exports.RiderController = RiderController;
/** Instance of the rider controller with all rider router handlers */
exports.controller = new RiderController();
//# sourceMappingURL=index.js.map