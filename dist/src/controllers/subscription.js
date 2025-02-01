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
exports.handlePaymentCallBack = exports.initiateSubscription = exports.getAllPlans = exports.deletePlan = exports.updateSubscription = exports.createSubscription = void 0;
const http_status_codes_1 = require("http-status-codes");
const date_fns_1 = require("date-fns");
const subscription_1 = require("../models/subscription");
const database_1 = require("../services/users/database");
const library_1 = require("../library");
const transactions_1 = require("../models/transactions");
const createSubscription = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const exists = yield subscription_1.Subscription.findOne({
        name: { $regex: new RegExp(`^${req.body.name}$`, "i") },
    });
    if (exists)
        library_1.sendError.duplicateRequestError();
    const subscription = yield subscription_1.Subscription.create(req.body);
    res.status(http_status_codes_1.StatusCodes.CREATED).json({
        success: true,
        message: "New subscription plan created",
        data: { subscription },
    });
});
exports.createSubscription = createSubscription;
const updateSubscription = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    res.status(http_status_codes_1.StatusCodes.CREATED).json({
        success: true,
        message: "Coming soon",
        // data: { subscription },
    });
});
exports.updateSubscription = updateSubscription;
const deletePlan = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { subscriptionId } = req.params;
    if (!subscriptionId)
        library_1.sendError.BadRequestError("Missing subscription Id");
    const subscription = yield subscription_1.Subscription.findOneAndDelete({
        subscriptionId,
    });
    if (!subscription)
        library_1.sendError.serverError("Something went wrong");
    res.status(http_status_codes_1.StatusCodes.CREATED).json({
        success: true,
        message: "success",
    });
});
exports.deletePlan = deletePlan;
const getAllPlans = (_, res) => __awaiter(void 0, void 0, void 0, function* () {
    const subscription_plans = yield subscription_1.Subscription.find();
    res.status(http_status_codes_1.StatusCodes.CREATED).json({
        success: true,
        data: { nbHits: subscription_plans.length, subscription_plans },
    });
});
exports.getAllPlans = getAllPlans;
/**
 * `POST` /api/v1/subscription/initiate-subscription
@payload {subscription_id, subscription_plan,redirect_url}
 */
function initiateSubscription(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        const user = req.session.user;
        if (user.subscription && user.subscription.active)
            library_1.sendError.BadRequestError(`You already have an active subscription plan which expires in ${(0, date_fns_1.formatDistanceToNow)(user.subscription.expiresAt)}`);
        const { subscription_id, subscription_plan, redirect_url } = req.body;
        const subscription = yield subscription_1.Subscription.findOne({
            subscriptionId: subscription_id,
        });
        if (!subscription)
            library_1.sendError.BadRequestError("That subscription package does not exist");
        let amount;
        let currency;
        if (subscription_plan === "monthly") {
            amount = subscription.plan_data.monthly.price;
            currency = subscription.plan_data.monthly.currency;
        }
        if (subscription_plan === "annual") {
            amount = subscription.plan_data.annual.price;
            currency = subscription.plan_data.annual.currency;
        }
        const tx_ref = (0, library_1.generateId)(6);
        const payload = {
            tx_ref,
            redirect_url,
            amount,
            customer: {
                email: user.email,
                name: `${user.fullName}`,
                phonenumber: `${user.phone[0]}`,
            },
            payment_plan: subscription_id,
            meta: {
                consumer_id: user.id,
                subscription_id,
                subscription_plan,
            },
            customizations: {
                logo: "https://res.cloudinary.com/doszbexiw/image/upload/v1721584228/hireus-logistics/0317C5DF-7F2A-49B2-91F9-766CB87042B9_ipc23w.jpg",
                title: "HireUs Logistics",
            },
            payment_options: "card banktransfer nqr account",
            currency,
        };
        // const verifyPaymentLink = await verifyFlwPayment(subscription_id);
        // console.log(verifyPaymentLink)
        // if (verifyPaymentLink.data.status === "success")
        //   sendError.BadRequestError("The transaction has already exist");
        const paymentUrl = yield (0, library_1.initiateFlwPayment)(payload);
        const transac = yield transactions_1.Transaction.create({
            type: "vendor-subscription",
            customer_id: user.id,
            // transaction_id: generateId(6),
            amount,
            ref: tx_ref,
            subscription_id,
            subscription_plan,
        });
        res.status(http_status_codes_1.StatusCodes.OK).json({
            success: true,
            message: "Redirect to the provided url to complete checkout",
            data: { paymentUrl },
        });
    });
}
exports.initiateSubscription = initiateSubscription;
/**
 * `POST` /subscription-callback
 * @payload {status, tx_ref, transaction_id}
 */
const handlePaymentCallBack = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { status, tx_ref, transaction_id } = req.body;
    const user = yield database_1.User.findById(req.user.userId);
    if (!user)
        (0, library_1.reject)();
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
            // Success! Confirm the customer's payment
            //   Send user a confirmation email
            transactionDetails.status = true;
            transactionDetails.transaction_id = transaction_id;
            yield transactionDetails.save();
            const subscription = yield subscription_1.Subscription.findOne({
                subscriptionId: transactionDetails.subscription_id,
            });
            const today = new Date(Date.now());
            let discount;
            let expiresAt = null;
            if (transactionDetails.subscription_plan === "monthly") {
                discount = subscription.plan_data.monthly.discount;
                expiresAt = (0, date_fns_1.addMonths)(today, 1);
            }
            if (transactionDetails.subscription_plan === "annual") {
                discount = subscription.plan_data.annual.discount;
                expiresAt = (0, date_fns_1.addYears)(today, 1);
            }
            user.subscription = {
                active: true,
                subscribedAt: today,
                plan: transactionDetails.subscription_plan,
                subscriptionId: transactionDetails.subscription_id,
                discount,
                expiresAt,
            };
            yield user.save();
            return res.status(200).json({
                success: "true",
                message: "Subscription successful",
                data: { user, transaction: transactionDetails },
            });
        }
        else {
            // Inform the customer their payment was unsuccessful
            library_1.sendError.BadRequestError("Sorry, this transaction could not be verified.");
        }
        return res.status(500).json({
            success: false,
            message: "Something went wrong, try again later.",
        });
    }
});
exports.handlePaymentCallBack = handlePaymentCallBack;
//# sourceMappingURL=subscription.js.map