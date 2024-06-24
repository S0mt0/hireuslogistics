import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";
import { JwtPayload } from "jsonwebtoken";

import { CustomRequest } from "../../../types";
import {
  Email,
  deleteImageFromCloudinary,
  obscureEmail,
  selectivelyUpdateRiderProfile,
  sendError,
  template,
  uploadImageToCloudinary,
  validateObjectId,
  verifyAuthorization,
} from "./../../../library";

import { RiderService, riderService } from "../database/service";
import { IRiderModel } from "../database/interface";
import { Rider } from "../database/model";

import { envs, timeIn } from "../../../config";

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
    const { userId } = req.user;

    const rider = await this.service.createAccount(req.body, userId);

    const { code, email, token } = rider.createEmailVerificationToken();

    const mailOptions = template.others.emailVerificationTemplate(
      rider.fullName,
      code
    );

    await this.mail.viaNodemailer({ ...mailOptions, to: email });

    res.setHeader("Authorization", token);
    return res.status(status.CREATED).json({
      success: true,
      message: `Booyah! You have just added one new rider! Activate account using the code that was sent to ${obscureEmail(email)}`,
    });
  };

  /**
   * @route {POST} /api/v1/r/verify-email
   * @access public */
  public verifyEmail = async (req: CustomRequest, res: Response) => {
    const { verification_code } = req.body;

    const { data, error } = verifyAuthorization(
      req,
      "That code was valid for 1 hour. Please try again."
    );

    if (error) sendError.unauthorizationError(error);

    const rider = await this.service.findByEmail((data as JwtPayload)?.email);

    if (rider.verified_email)
      return res.status(status.OK).json({
        success: true,
        message: "This email is already verified.",
      });

    if (verification_code.toString() !== (data as JwtPayload)?.code.toString())
      sendError.BadRequestError("Oops! That code was not a match, try again.");

    rider.verified_email = true;
    await rider.save();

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

    const { data, error } = verifyAuthorization(req);

    if (error) sendError.unauthorizationError(error);

    const token = await this.service.verifyPasswordResetCode({
      ...(data as JwtPayload),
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

    if (!(data as JwtPayload).userId) sendError.unauthorizationError();

    const rider = await this.service.resetPassword({
      ...(data as JwtPayload),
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

    const rider = await this.service.findByEmail((data as JwtPayload).email);
    if (!rider)
      sendError.notfoundError("We could not find this rider in our records.");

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
  public resendEmailVerificationCode = async (
    req: CustomRequest,
    res: Response
  ) => {
    const { data, error } = verifyAuthorization(req);
    if (error) sendError.unauthorizationError(error);

    const rider = await this.service.findByEmail((data as JwtPayload).email);
    if (!rider)
      sendError.notfoundError("We could not find this rider in our records.");

    const { code, token, email } = rider.createEmailVerificationToken();

    const mailOptions = template.others.emailVerificationResendTemplate(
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

  public getProfile = async (req: CustomRequest, res: Response) => {
    const { userId } = req.user;

    const rider = await this.service.findByRiderId(userId);

    if (!rider)
      sendError.notfoundError(
        "Sorry, we could not find that rider in our database."
      );

    return res.status(status.OK).json({ success: true, data: { rider } });
  };

  public changePassword = async (req: CustomRequest, res: Response) => {
    const { userId } = req.user;
    const payload = req.body;

    await this.service.updatePassword(userId, payload);

    return res
      .status(status.OK)
      .json({ success: true, message: "Password update successful" });
  };

  public setAddress = async (req: CustomRequest, res: Response) => {
    const { userId } = req.user;
    const payload = req.body;

    const lat = payload.latitude;
    const long = payload.longitude;

    const data = {
      ...payload,
      location: { type: "Point", coordinates: [long, lat] },
    };

    const rider = await this.service.updateAddress(userId, data);

    return res.status(status.OK).json({
      success: true,
      message: "Your address has been set.",
      data: { rider },
    });
  };

  public updateProfile = async (req: CustomRequest, res: Response) => {
    const { userId } = req.user;
    let payload = req.body;
    const file = req.files;

    const rider = await this.service.findByRiderId(userId);

    if (!rider)
      sendError.notfoundError(
        "Sorry, we could not find that rider in our database."
      );

    if (rider.status === "suspended")
      sendError.unauthorizationError(
        "Your account has been suspended👊🚫! Please contact the admin."
      );

    const oldAvatarUrl = rider.avatarUrl;
    let avatarUrl = rider.avatarUrl;

    if (
      file &&
      file.avatar &&
      Object.keys(file?.avatar)?.length &&
      Object.values(file?.avatar)?.length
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
    const riderId = req.user?.userId;

    const { shipments, page } = await this.service.getShipmentsWithin({
      query,
      riderId,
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
   * Get rider's shipments history
   * @route {POST} /api/v1/r/shipments/history
   * @access protected
   */
  public getAllShipmentHistory = async (req: CustomRequest, res: Response) => {
    const query = req.query;
    const riderId = req.user?.userId;

    const shipments = await this.service.getAllHistory({
      query,
      riderId,
    });

    return res.status(status.OK).json({
      success: true,
      message: "success",
      data: { shipments },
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
    const { userId } = req.user;

    const insight = await this.service.lookupRider(userId);

    let message = "Success";
    if (!insight) message = "You have no recorded activities yet.";

    return res.status(status.OK).json({
      success: true,
      message,
      data: { insight },
    });
  };

  /**
   * Handles request to accept a pending shipment
   * @route {POST} /api/v1/r/shipments/:shipmentId/accept
   * @access protected
   */
  public acceptShipment = async (req: CustomRequest, res: Response) => {
    const { shipmentId } = req.params;
    const riderId = req.user?.userId;

    if (!shipmentId) sendError.BadRequestError("Missing shipment Id");
    validateObjectId(shipmentId);

    const { shipment, rider } = await this.service.acceptShipment({
      riderId,
      shipmentId,
    });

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
    const riderId = req.user?.userId;
    const data = req.body;

    if (!shipmentId) sendError.BadRequestError("Missing shipment Id");
    validateObjectId(shipmentId);

    const shipment = await this.service.updateStatus({
      riderId,
      shipmentId,
      data,
    });

    return res.status(status.OK).json({
      success: true,
      message: `Success`,
      data: { shipment },
    });
  };
}

/** Instance of the rider controller with all rider router handlers */
export const controller = new RiderController();
