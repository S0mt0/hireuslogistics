import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";
import { JwtPayload } from "jsonwebtoken";

import { CustomRequest } from "../../../types";
import {
  Email,
  obscureEmail,
  sendError,
  template,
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

    const rider = await this.service.authenticateEmail({
      ...(data as JwtPayload),
      verification_code,
    });

    await this.mail.send({
      to: rider.email,
      subject: "Welcome to HireUs Logistics",
      context: {
        username: rider.username,
        password: rider.plate_number,
        fullName: rider.fullName,
        // `company_name` as a property is accessible because it's been autopopulated from the schema definition
        company: (rider.company as any)?.company_name,
        riderId: rider.rider_id,
        baseUrl: envs.baseUrl,
      },
      template: "rider-onboarding",
    });

    res.setHeader("Authorization", rider.createAccessToken());
    return res.status(status.OK).json({
      success: true,
      message:
        "Email verification successful. Check your inbox for more details.",
      data: { user: rider },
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
    }

    res.setHeader("Authorization", rider.createAccessToken());
    return res.status(status.OK).json({
      success: true,
      message: "Login successful",
      data: { user: rider },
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
      data: { user: rider },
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

    if (!(data as JwtPayload).userId) sendError.unauthorizationError();

    const rider = await this.service.findByEmail((data as JwtPayload).email);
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

    if (!(data as JwtPayload).userId) sendError.unauthorizationError();

    const rider = await this.service.findByEmail((data as JwtPayload).email);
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
}

/** Instance of the rider controller with all rider router handlers */
export const controller = new RiderController();
