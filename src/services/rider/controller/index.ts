import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import { CustomRequest } from "../../../types";
import {
  Email,
  deleteImageFromCloudinary,
  generateId,
  initiateFlwPayment,
  obscureEmail,
  reject,
  selectivelyUpdateRiderProfile,
  sendError,
  template,
  uploadImageToCloudinary,
  validateObjectId,
  verifyAuthorization,
  verifyFlwPayment,
} from "./../../../library";

import { RiderService, riderService } from "../database/service";
import { IRiderModel } from "../database/interface";
import { Rider } from "../database/model";

import { envs, timeIn } from "../../../config";

import { Transaction } from "../../../models/transactions";
import { PaymentInitializationPayload } from "../../../types/utils";

export class RiderController {
  public db = "Rider";
  protected service: RiderService;
  protected model: IRiderModel;
  private mail: Email;

  constructor() {
    this.service = riderService;
    this.model = Rider;
    this.mail = new Email();
  }

  /**
   * @route {POST} /api/v1/c/r/register
   * @access public */
  public register = async (req: CustomRequest, res: Response) => {
    const rider = await this.service.createAccount(
      req.body,
      req.session.company
    );

    await this.mail.send({
      to: rider.email,
      subject: "Welcome to HireUs Logistics",
      context: {
        password: rider.plate_number,
        fullName: rider.fullName,
        // `company_name` as a property is accessible because it's been autopopulated from the rider's schema definition
        company: (rider.company as any)?.company_name,
        riderId: rider.rider_id,
        baseUrl: envs.baseUrl,
        email: rider.email,
      },
      template: "rider-onboarding",
    });

    res.setHeader("Authorization", rider.createAccessToken());
    return res.status(status.OK).json({
      success: true,
      message:
        "Email verification successful. Check your inbox for more details.",
      data: { rider },
    });
  };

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
  public logIn = async (req: CustomRequest, res: Response) => {
    const rider = await this.service.authenticate(req.body);

    // Check if email of user trying to login is verified. If it is not yet verified, mail them a verification code instead,else log them in.
    if (!rider.verified_email) {
      const { code, email, token } = rider.createEmailVerificationToken();

      const mailOptions = template.others.emailVerificationResendTemplate(
        rider.fullName,
        code
      );

      await this.mail.viaNodemailer({
        ...mailOptions,
        to: email,
      });

      res.setHeader("Authorization", token);
      return sendError.unauthorizationError(
        "Please verify your account. A code was just sent to your email."
      );
    }

    res.setHeader("Authorization", rider.createAccessToken());
    return res.status(status.OK).json({
      success: true,
      message: "Login successful",
      data: { rider },
    });
  };

  /**
   * Handles initialization of request to reset password
   * @route {POST} /api/v1/r/forgot-password
   * @access public */
  public forgotPassword = async (req: CustomRequest, res: Response) => {
    const { email } = req.body;

    const rider = await this.service.findByEmail(email);
    if (!rider) reject();

    const { code, token } = rider.createResetPasswordToken();

    const mailOptions = template.others.resetPasswordTemplate(
      rider.fullName,
      code
    );

    await this.mail.viaNodemailer({ ...mailOptions, to: rider.email });

    res.setHeader("Authorization", token);
    return res.status(status.OK).json({
      success: true,
      message: `A code has been sent to ${obscureEmail(rider.email)}`,
    });
  };

  public verifyPasswordResetCode = async (
    req: CustomRequest,
    res: Response
  ) => {
    const payload = req.body;

    const { data, error } = verifyAuthorization(
      req,
      "That code was valid for 15 minutes. Please try again."
    );

    if (error) sendError.unauthorizationError(error);

    const token = await this.service.verifyPasswordResetCode({
      ...data,
      ...payload,
    });

    res.setHeader("Authorization", token);
    return res.status(status.OK).json({
      success: true,
      message: "You rock! Now, let's create you a new password.",
    });
  };

  /**
   * Handles resetting forgotten password
   * @route {PUT} /api/v1/r/reset-password
   * @access public */
  public resetPassword = async (req: CustomRequest, res: Response) => {
    const payload = req.body;

    const { data, error } = verifyAuthorization(req);
    if (error) sendError.unauthorizationError(error);

    const rider = await this.service.resetPassword({
      ...data,
      ...payload,
    });

    const mailOptions = template.others.newPasswordSuccessTemplate(
      rider.fullName
    );

    await this.mail.viaNodemailer({ ...mailOptions, to: rider.email });

    res.setHeader("Authorization", rider.createAccessToken());
    return res.status(status.OK).json({
      success: true,
      message: "Voila! Your password was changed successfully",
      data: { rider },
    });
  };

  /**
   * Handles request to resend code used to initiate resetting forgotten password
   * @route {GET} /api/v1/r/password/resend-code
   * @access public */
  public resendPasswordResetCode = async (
    req: CustomRequest,
    res: Response
  ) => {
    const { data, error } = verifyAuthorization(req);
    if (error) sendError.unauthorizationError(error);

    const rider = await this.service.findByEmail(data.email);
    if (!rider) reject();

    const { code, token, email } = rider.createResetPasswordToken();

    const mailOptions = template.others.resetPasswordTemplate(
      rider.fullName,
      code
    );

    await this.mail.viaNodemailer({
      ...mailOptions,
      to: email,
    });

    res.setHeader("Authorization", token);
    return res.status(status.OK).json({
      success: true,
      message: `A code has been sent to ${obscureEmail(email)}`,
    });
  };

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

  public getProfile = async (req: CustomRequest, res: Response) => {
    return res
      .status(status.OK)
      .json({ success: true, data: { rider: req.session.rider } });
  };

  public changePassword = async (req: CustomRequest, res: Response) => {
    const payload = req.body;
    const user = req.session.rider;

    const oldPasswordIsValid = await user.verifyPassword(payload.old_password);

    if (!oldPasswordIsValid)
      sendError.BadRequestError("Current password is incorrect");

    user.password = payload.new_password;
    await user.save();

    return res
      .status(status.OK)
      .json({ success: true, message: "Password update successful" });
  };

  public setAddress = async (req: CustomRequest, res: Response) => {
    const rider = req.session.rider;

    rider.address = req.body;
    rider.defaultAddress = false;
    await rider.save();

    return res.status(status.OK).json({
      success: true,
      message: "Your address has been updated",
      data: { rider },
    });
  };

  public updateProfile = async (req: CustomRequest, res: Response) => {
    let payload = req.body;
    const file = req.files;
    const rider = req.session.rider;

    if (rider.status === "suspended")
      sendError.unauthorizationError(
        "Your account has been suspended👊🚫! Please contact the admin."
      );

    const oldAvatarUrl = rider.avatarUrl;
    let avatarUrl = rider.avatarUrl;

    if (
      file &&
      file?.avatar &&
      Object.keys(file.avatar).length &&
      Object.values(file.avatar).length
    ) {
      avatarUrl = await uploadImageToCloudinary(file.avatar);

      // Delete rider's old profile avatar after successful profile update and image upload to save cloud storage
      if (avatarUrl !== oldAvatarUrl)
        await deleteImageFromCloudinary(oldAvatarUrl);
    }

    const updated_profile = await selectivelyUpdateRiderProfile(rider, {
      ...payload,
      avatarUrl,
    });

    return res.status(status.OK).json({
      success: true,
      message: "Profile updated successfully",
      data: { rider: updated_profile },
    });
  };

  /**
   * Handles request to report a rider
   * @route {POST} /api/v1/r/report-rider
   * @access protected
   */
  public reportRider = async (req: CustomRequest, res: Response) => {
    const { userId } = req.user;
    validateObjectId(req.body.riderId);

    const shipments = await this.service.shipmentModel.find({
      createdBy: userId,
      rider: req.body.riderId,
    });

    if (!shipments.length)
      sendError.BadRequestError(
        "You can only report a rider that was assigned to your shipment."
      );

    await this.service.addReport({ ...req.body, reportedBy: userId });

    return res.status(status.OK).json({
      success: true,
      message: "Success",
    });
  };

  /**
   * Handles request to fetch all shipment (5-6 km) within a rider's location
   * @route {POST} /api/v1/r/shipments/get-shipments-within
   * @access protected
   */
  public getNearbyPendingShipments = async (
    req: CustomRequest,
    res: Response
  ) => {
    const query = req.query;
    const rider = req.session.rider;

    const { shipments, page } = await this.service.getShipmentsWithin({
      query,
      rider,
    });

    let message = "Success";

    if (shipments.length)
      message = "Here are all the shipments closest to you.";

    if (!shipments.length && page <= 1)
      message =
        "Hey champ, currently there are no shipments close to you. Please check back again soon.";

    return res.status(status.OK).json({
      success: true,
      message,
      data: { nbHits: shipments.length, shipments },
    });
  };

  
  /**
 * Handles request to fetch all riders (within a specified radius) near a location.
 * @route {POST} /api/v1/r/riders/get-nearby-riders
 * @access protected
 */
public getNearbyRiders = async (req: CustomRequest, res: Response) => {
  const query = req.query;

  const user = req.session.user;

  const { riders, page } = await this.service.getNearbyRiders({
    query,
    user,
  });

  let message = "Success";

  if (!riders.length && page <= 1)
    message =
      "Currently, there are no riders close to your location. Please check back later.";

  return res.status(status.OK).json({
    success: true,
    message,
    data: { nbHits: riders.length, riders },
  });
};


  /**
   * Get rider's shipments history
   * @route {POST} /api/v1/r/shipments/history
   * @access protected
   */
  public getAllShipmentHistory = async (req: CustomRequest, res: Response) => {
    const query = req.query;
    const riderId = req.user?.userId;

    const result = await this.service.getAllHistory({
      query,
      riderId,
    });

    return res.status(status.OK).json({
      success: true,
      message: "success",
      data: result,
    });
  };

  /**
   * Get rider's shipments history
   * @route {POST} /api/v1/r/shipments/history/:shipmentId
   * @access protected
   */
  public getSingleShipmentHistory = async (
    req: CustomRequest,
    res: Response
  ) => {
    const { shipmentId } = req.params;
    const riderId = req.user?.userId;

    if (!shipmentId) sendError.BadRequestError("Missing shipment Id");
    validateObjectId(shipmentId);

    const shipment = await this.service.getSingleHistory({
      riderId,
      shipmentId,
    });

    return res.status(status.OK).json({
      success: true,
      message: "success",
      data: { shipment },
    });
  };

  /**
   * Summary of rider's activites
   * @route {POST} /api/v1/r/insight
   * @access protected
   */
  public lookupInsight = async (req: CustomRequest, res: Response) => {
    const rider = req.session.rider;
    const query = req.query;

    const insight = await this.service.lookupRider(rider._id, query);

    return res.status(status.OK).json({
      success: true,
      data: insight,
    });
  };

  public async initiatePayment(req: CustomRequest, res: Response) {
    const rider = req.session.rider;

    const { redirect_url } = req.query;
    if (!redirect_url) sendError.BadRequestError("No redirect_url provided!");

    const tx_ref = generateId(6);

    const payload: PaymentInitializationPayload = {
      tx_ref,
      redirect_url: redirect_url as string,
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

    const paymentUrl = await initiateFlwPayment(payload);

    await Transaction.create({
      type: "rider-payment",
      customer_id: rider.id,
      amount: rider.outstanding_commision.toString(),
      ref: tx_ref,
    });

    res.status(status.OK).json({
      success: true,
      message: "Redirect to the provided url to complete checkout",
      data: { paymentUrl },
    });
  }

  /**
   * @payload {status, tx_ref, transaction_id}
   */
  public handlePaymentCallBack = async (req: CustomRequest, res: Response) => {
    const { status, tx_ref, transaction_id } = req.body;
    const rider = req.session.rider;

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
        //   Send rider a confirmation email
        transactionDetails.status = true;
        transactionDetails.transaction_id = transaction_id;
        await transactionDetails.save();

        rider.outstanding_commision -= response.data.amount;

        await rider.save();

        return res.status(200).json({
          success: "true",
          message: "Transaction successful",
          data: { rider, transaction: transactionDetails },
        });
      } else {
        // Inform the rider their payment was unsuccessful
        sendError.BadRequestError(
          "This transaction could not be verified, try again."
        );
      }
    }

    return res.status(500).json({
      success: false,
      message: "Something went wrong, try again later.",
    });
  };

  /**
   * Handles request to accept a pending shipment
   * @route {POST} /api/v1/r/shipments/:shipmentId/accept
   * @access protected
   */
  public acceptShipment = async (req: CustomRequest, res: Response) => {
    const { shipmentId } = req.params;
    const rider = req.session.rider;

    if (!shipmentId) sendError.BadRequestError("Missing shipment Id");
    validateObjectId(shipmentId);

    const shipment = await this.service.acceptShipment({
      rider,
      shipmentId,
    });

    rider.engaged = true;
    await rider.save();

    return res.status(status.OK).json({
      success: true,
      message: `Shipment #${shipment.tracking_number} accepted. Update shipment status to 'Ongoing' as soon as package gets picked up from the pickup location.`,
      data: { shipment, rider },
    });
  };

  /**
   * Updates the shipment status
   * @route {POST} /api/v1/r/shipments/:shipmentId/update-status
   * @access protected
   */
  public setShipmentStatus = async (req: CustomRequest, res: Response) => {
    const { shipmentId } = req.params;
    const rider = req.session.rider;

    if (!shipmentId) sendError.BadRequestError("Missing shipment ID");
    validateObjectId(shipmentId);

    const shipment = await this.service.updateStatus({
      rider,
      shipmentId,
      data: req.body,
    });

    return res.status(status.OK).json({
      success: true,
      message: `Success`,
      data: { shipment, rider },
    });
  };
}

/** Instance of the rider controller with all rider router handlers */
export const controller = new RiderController();
