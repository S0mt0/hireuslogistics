import { CookieOptions, Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import { CustomRequest } from "../../../types";
import {
  Email,
  sendError,
  template,
  verifyAuthorization,
} from "./../../../library";

import { RiderService, riderService } from "../database/service";
import { IRiderModel } from "../database/interface";
import { Rider } from "../database/model";
import { timeIn } from "../../../config";
import Handlebars from "handlebars";
import { JwtPayload } from "jsonwebtoken";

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
      data: { rider },
      message: "Booyah! You have just added one new rider!",
    });
  };

  /**
   * Handles verification of email for `personal`, `company`, `admin`, and `vendor` account types after signup
   * @route {POST} /api/v1/auth/verify-email
   * @access public */
  public verifyEmail = async (req: CustomRequest, res: Response) => {
    const { verification_code } = req.body;

    const { data, error } = verifyAuthorization(req);

    if (error) sendError.unauthorizationError(error);

    const rider = await this.service.authenticateEmail({
      ...(data as JwtPayload),
      verification_code,
    });

    res.setHeader("Authorization", rider.createAccessToken());
    return res.status(status.OK).json({
      success: true,
      message: "Email verification successful",
      data: { user: rider },
    });
  };

  /**
   * Handles user login for `personal`, `company`, `admin`, and `vendor` account types
   * @route {POST} /api/v1/auth/login
   * @access public */
  public logIn = async (req: CustomRequest, res: Response) => {
    const rider = await this.service.authenticate(req.body);
    const { code, email, token } = rider.createEmailVerificationToken();

    // Check if email of user trying to login is verified. If it is not yet verified, mail them a verification code instead,else log them in.
    if (!rider.verified_email) {
      const mailOptions = template.others.emailVerificationResendTemplate(
        rider.fullName,
        code
      );

      await this.mail.viaNodemailer({
        ...mailOptions,
        to: email,
      });
    }

    res.setHeader("Authorization", token);
    return res.status(status.OK).json({
      success: true,
      message: "Login successful",
      data: { user: rider },
    });
  };

  /**
   * Handles initialization of request to reset password for `personal`, `company`, `admin`, and `vendor` account types
   * @route {POST} /api/v1/auth/forgot-password
   * @access public */
  public forgotPassword = async (req: CustomRequest, res: Response) => {
    const { email, account_type } = req.body;

    switch (account_type) {
      case accounts.PERSONAL:
      case accounts.VENDOR:
      case accounts.ADMIN:
        const u_doc = await this.services.userService.findByEmail(email);

        const a_reset_data = u_doc.createResetPasswordToken();

        rider = u_doc;
        this.code = a_reset_data.code;
        this.token = a_reset_data.token;
        break;

      case accounts.COMPANY:
        const c_doc = await this.services.companyAccService.findByEmail(email);

        const c_reset_data = c_doc.createResetPasswordToken();

        rider = c_doc;
        this.code = c_reset_data.code;
        this.token = c_reset_data.token;
        break;

      default:
        sendError.BadRequestError("Provided account type is not supported");
        break;
    }

    if (rider.account_type === accounts.COMPANY) {
      const mailOptions = template.company.resetPasswordCompanyTemplate(
        this.code
      );

      await this.mail.viaNodemailer({
        ...mailOptions,
        to: rider.contact.email,
      });
    } else {
      const mailOptions = template.others.resetPasswordTemplate(
        rider.fullName,
        this.code
      );

      await this.mail.viaNodemailer({ ...mailOptions, to: rider.email });
    }

    res.setHeader("Authorization", this.token);
    return res.status(status.OK).json({
      success: true,
      message: `A code has been sent to ${obscureEmail(rider.email || rider.contact.email)}`,
    });
  };

  public verifyPasswordResetCode = async (
    req: CustomRequest,
    res: Response
  ) => {
    const payload = req.body;

    const { data, error } = verifyAuthorization(req);

    if (error) sendError.unauthorizationError(error);

    if (typeof data !== "string") {
      switch (data.account_type) {
        case accounts.PERSONAL:
        case accounts.VENDOR:
        case accounts.ADMIN:
          const u_token =
            await this.services.userService.verifyPasswordResetCode({
              ...data,
              ...payload,
            });

          this.token = u_token;
          break;

        case accounts.COMPANY:
          const c_token =
            await this.services.companyAccService.verifyPasswordResetCode({
              ...data,
              ...payload,
            });

          this.token = c_token;
          break;

        default:
          sendError.BadRequestError("Provided account type is not supported");
          break;
      }
    }

    res.setHeader("Authorization", this.token);
    return res.status(status.OK).json({
      success: true,
      message: "You rock! Now, let's create you a new password.",
    });
  };

  /**
   * Handles resetting forgotten password
   * @route {PUT} /api/v1/auth/reset-password
   * @access public
   */
  public resetPassword = async (req: CustomRequest, res: Response) => {
    const payload = req.body;

    const { data, error } = verifyAuthorization(req);

    if (error) sendError.unauthorizationError(error);

    if (typeof data !== "string") {
      if (!data.userId) sendError.unauthorizationError();

      switch (data.account_type) {
        case accounts.PERSONAL:
        case accounts.VENDOR:
        case accounts.ADMIN:
          const u_doc = await this.services.userService.resetPassword({
            ...data,
            ...payload,
          });

          rider = u_doc;
          break;

        case accounts.COMPANY:
          const c_doc = await this.services.companyAccService.resetPassword({
            ...data,
            ...payload,
          });

          rider = c_doc;
          break;

        default:
          sendError.BadRequestError("Provided account type is not supported");
          break;
      }
    }

    if (rider.account_type === accounts.COMPANY) {
      const mailOptions = template.company.newPasswordSuccessCompanyTemplate(
        rider.company_name
      );

      await this.mail.viaNodemailer({
        ...mailOptions,
        to: rider.contact.email,
      });
    } else {
      const mailOptions = template.others.newPasswordSuccessTemplate(
        rider.fullName
      );

      await this.mail.viaNodemailer({ ...mailOptions, to: rider.email });
    }

    res.setHeader("Authorization", rider.createAccessToken());
    return res.status(status.OK).json({
      success: true,
      message: "Voila! Your password was changed successfully",
      data: { user: rider },
    });
  };

  /**
   * Handles request to resend code used to initiate resetting forgotten password
   * @route {GET} /api/v1/auth/password/resend-code
   * @access public
   */
  public resendPasswordResetCode = async (
    req: CustomRequest,
    res: Response
  ) => {
    const { data, error } = verifyAuthorization(req);
    if (error) sendError.unauthorizationError(error);

    if (typeof data !== "string") {
      if (!data.email) sendError.unauthorizationError();

      switch (data.account_type) {
        case accounts.PERSONAL:
        case accounts.VENDOR:
        case accounts.ADMIN:
          const u_doc = await this.services.userService.findByEmail(data.email);

          const u_reset_data = u_doc.createResetPasswordToken();

          rider = u_doc;
          this.code = u_reset_data.code;
          this.token = u_reset_data.token;
          break;

        case accounts.COMPANY:
          const c_doc = await this.services.companyAccService.findByEmail(
            data.email
          );

          const c_reset_data = c_doc.createResetPasswordToken();

          rider = c_doc;
          this.code = c_reset_data.code;
          this.token = c_reset_data.token;
          break;

        default:
          sendError.BadRequestError("Provided account type is not supported");
          break;
      }
    }

    if (rider.account_type === accounts.COMPANY) {
      const mailOptions = template.company.resetPasswordCompanyTemplate(
        this.code
      );

      await this.mail.viaNodemailer({
        ...mailOptions,
        to: rider.contact.email,
      });
    } else {
      const mailOptions = template.others.resetPasswordTemplate(
        rider.fullName,
        this.code
      );

      await this.mail.viaNodemailer({
        ...mailOptions,
        to: rider.email,
      });
    }

    res.setHeader("Authorization", this.token);
    return res.status(status.OK).json({
      success: true,
      message: `A code has been sent to ${obscureEmail(rider.email || rider.contact.email)}`,
    });
  };

  /**
   * Handles request to resend email verification code
   * @route {GET} /api/v1/auth/email/resend-code
   * @access public
   */
  public resendEmailVerificationCode = async (
    req: CustomRequest,
    res: Response
  ) => {
    const { data, error } = verifyAuthorization(req);
    if (error) sendError.unauthorizationError(error);

    if (typeof data !== "string") {
      if (!data.email) sendError.unauthorizationError();

      switch (data.account_type) {
        case accounts.PERSONAL:
        case accounts.VENDOR:
        case accounts.ADMIN:
          const u_doc = await this.services.userService.findByEmail(data.email);

          const u_reset_data = u_doc.createEmailVerificationToken();

          rider = u_doc;
          this.code = u_reset_data.code;
          this.token = u_reset_data.token;
          break;

        case accounts.COMPANY:
          const c_doc = await this.services.companyAccService.findByEmail(
            data.email
          );

          const c_reset_data = c_doc.createEmailVerificationToken();

          rider = c_doc;
          this.code = c_reset_data.code;
          this.token = c_reset_data.token;
          break;

        default:
          sendError.BadRequestError("Provided account type is not supported");
          break;
      }
    }

    if (rider.account_type === accounts.COMPANY) {
      const mailOptions = template.company.emailVerificationCompanyTemplate(
        rider.company_name,
        this.code
      );

      await this.mail.viaNodemailer({
        ...mailOptions,
        to: rider.contact.email,
      });
    } else {
      const mailOptions = template.others.emailVerificationResendTemplate(
        rider.fullName,
        this.code
      );

      await this.mail.viaNodemailer({
        ...mailOptions,
        to: rider.email,
      });
    }

    res.setHeader("Authorization", this.token);
    return res.status(status.OK).json({
      success: true,
      message: `A code has been sent to ${obscureEmail(rider.email || rider.contact.email)}`,
    });
  };
}

/** Instance of the rider controller with all rider router handlers */
export const controller = new RiderController();
