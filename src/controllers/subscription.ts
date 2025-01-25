import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";
import { addMonths, addYears, formatDistanceToNow } from "date-fns";

import { CustomRequest } from "../types";

import { Subscription } from "../models/subscription";
import { User } from "../services/users/database";
import {
  generateId,
  initiateFlwPayment,
  reject,
  sendError,
  verifyFlwPayment,
} from "../library";
import { PaymentInitializationPayload } from "../types/utils";
import { Transaction } from "../models/transactions";
import { SUBSCRIPTION_HASH } from "../config";

export const createSubscription = async (req: CustomRequest, res: Response) => {
  const exists = await Subscription.findOne({
    name: { $regex: new RegExp(`^${req.body.name}$`, "i") },
  });

  if (exists) sendError.duplicateRequestError();

  const subscription = await Subscription.create(req.body);

  res.status(status.CREATED).json({
    success: true,
    message: "New subscription plan created",
    data: { subscription },
  });
};

export const updateSubscription = async (req: CustomRequest, res: Response) => {
  res.status(status.CREATED).json({
    success: true,
    message: "Coming soon",
    // data: { subscription },
  });
};

export const deletePlan = async (req: CustomRequest, res: Response) => {
  const { subscriptionId } = req.params;
  if (!subscriptionId) sendError.BadRequestError("Missing subscription Id");

  const subscription = await Subscription.findOneAndDelete({
    subscriptionId,
  });

  if (!subscription) sendError.serverError("Something went wrong");

  res.status(status.CREATED).json({
    success: true,
    message: "success",
  });
};

export const getAllPlans = async (_: CustomRequest, res: Response) => {
  const subscription_plans = await Subscription.find();

  res.status(status.CREATED).json({
    success: true,
    data: { nbHits: subscription_plans.length, subscription_plans },
  });
};

/**
 * `POST` /api/v1/initiate-subscription 
@payload {subscription_id, subscription_plan,redirect_url}
 */
export async function initiateSubscription(req: CustomRequest, res: Response) {
  const user = req.session.user;

  if (user.subscription && user.subscription.active)
    sendError.BadRequestError(
      `You already have an active subscription plan which expires in ${formatDistanceToNow(user.subscription.expiresAt)}`
    );

  const { subscription_id, subscription_plan, redirect_url } = req.body;
<<<<<<< HEAD

=======
>>>>>>> origin/main
  const subscription = await Subscription.findOne({
    subscriptionId: subscription_id,
  });

  if (!subscription)
    sendError.BadRequestError("That subscription package does not exist");

  let amount: string;
  let currency: string;

  if (subscription_plan === "monthly") {
    amount = subscription.plan_data.monthly.price;
    currency = subscription.plan_data.monthly.currency;
  }
  if (subscription_plan === "annual") {
    amount = subscription.plan_data.annual.price;
    currency = subscription.plan_data.annual.currency;
  }
  const tx_ref = generateId(6);

  const payload: PaymentInitializationPayload = {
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

<<<<<<< HEAD
  // const verifyPaymentLink = await verifyFlwPayment(subscription_id);
  // console.log(verifyPaymentLink)

  // if (verifyPaymentLink.data.status === "success")
  //   sendError.BadRequestError("The transaction has already exist");

  const paymentUrl = await initiateFlwPayment(payload);

 const transac =  await Transaction.create({
    type: "vendor-subscription",
    customer_id: user.id,
    // transaction_id: generateId(6),
=======
  const paymentUrl = await initiateFlwPayment(payload);

  await Transaction.create({
    type: "vendor-subscription",
    customer_id: user.id,
>>>>>>> origin/main
    amount,
    ref: tx_ref,
    subscription_id,
    subscription_plan,
  });

  res.status(status.OK).json({
    success: true,
    message: "Redirect to the provided url to complete checkout",
<<<<<<< HEAD
    data: { paymentUrl, transac },
=======
    data: { paymentUrl },
>>>>>>> origin/main
  });
}

/**
 * `POST` /subscription-callback
 * @payload {status, tx_ref, transaction_id}
 */
export const handlePaymentCallBack = async (
  req: CustomRequest,
  res: Response
) => {
  const { status, tx_ref, transaction_id } = req.body;
  const user = await User.findById(req.user.userId);
  if (!user) reject();

  if (status === "successful" || status === "completed") {
    const transactionDetails = await Transaction.findOne({
      ref: tx_ref,
    });

    if (!transactionDetails)
      sendError.notfoundError("This transaction was not found");

    if (transactionDetails.status)
      sendError.duplicateRequestError(
        "This transaction has already been approved"
      );

    const response = await verifyFlwPayment(transaction_id);

    if (
      response.data.status === "successful" &&
      response.data.amount === +transactionDetails.amount &&
      response.data.currency === "NGN"
    ) {
      // Success! Confirm the customer's payment
      //   Send user a confirmation email
      transactionDetails.status = true;
      transactionDetails.transaction_id = transaction_id;
      await transactionDetails.save();

      const subscription = await Subscription.findOne({
        subscriptionId: transactionDetails.subscription_id,
      });

      const today = new Date(Date.now());

      let discount: string;
      let expiresAt: Date | null = null;

      if (transactionDetails.subscription_plan === "monthly") {
        discount = subscription.plan_data.monthly.discount;
        expiresAt = addMonths(today, 1);
      }

      if (transactionDetails.subscription_plan === "annual") {
        discount = subscription.plan_data.annual.discount;
        expiresAt = addYears(today, 1);
      }

      user.subscription = {
        active: true,
        subscribedAt: today,
        plan: transactionDetails.subscription_plan,
        subscriptionId: transactionDetails.subscription_id,
        discount,
        expiresAt,
      };

      await user.save();

      return res.status(200).json({
        success: "true",
        message: "Subscription successful",
        data: { user, transaction: transactionDetails },
      });
    } else {
      // Inform the customer their payment was unsuccessful
      sendError.BadRequestError(
        "Sorry, this transaction could not be verified."
      );
    }

    return res.status(500).json({
      success: false,
      message: "Something went wrong, try again later.",
    });
  }
};
