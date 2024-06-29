import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import { CompanyAccService, companyAccService } from "../../company/database";
import { userService, UserService } from "../../users/database";

import {
  Email,
  obscureEmail,
  sendError,
  verifyAuthorization,
  template,
} from "../../../library";

import { accounts, timeIn } from "../../../config";

import { CustomRequest } from "../../../types";

class AuthController {
  private services: {
    companyAccService: CompanyAccService;
    userService: UserService;
  };

  private mail: Email;
  private token: string | null;
  private code: string | number | null;
  private session: any;

  constructor() {
    this.services = {
      companyAccService: companyAccService,
      userService: userService,
    };

    this.mail = new Email();
    this.token = null;
    this.code = null;
    this.session = null;
  }

  /**
   * Handles registration of the various accounts including `personal`, `company`, `admin`, and `vendor` accounts
   * @route {POST} /api/v1/auth/sign-up
   * @access public
   */
  public signUp = async (req: CustomRequest, res: Response) => {
    const payload = req.body;

    // Check for account types and make registrations based on it.
    switch (payload.account_type) {
      // COMPANY ACCOUNT REGISTRATION
      case accounts.COMPANY:
        // step 1: create a new company account
        const newCompanyAcc =
          await this.services.companyAccService.createAccount(payload);

        // step 2: create email verification token, and extract verification code, and email
        const c_data = newCompanyAcc.createEmailVerificationToken();

        this.session = newCompanyAcc;
        this.token = c_data.token;
        this.code = c_data.code;
        break;

      // USER ACCOUNT REGISTRATION
      case accounts.PERSONAL:
      case accounts.VENDOR:
      case accounts.ADMIN:
        // step 1: create a new personal account
        const newUser = await this.services.userService.createAccount(payload);

        // step 2: create email verification token, and extract verification code, and email
        const u_data = newUser.createEmailVerificationToken();

        this.session = newUser;
        this.code = u_data.code;
        this.token = u_data.token;
        break;

      default:
        sendError.BadRequestError("Provided account type is not supported");
        break;
    }

    if (this.session.account_type === accounts.COMPANY) {
      const mailOptions = template.company.emailVerificationCompanyTemplate(
        this.session.company_name,
        this.code
      );

      await this.mail.viaNodemailer({
        ...mailOptions,
        to: this.session.contact.email,
      });
    } else {
      const mailOptions = template.others.emailVerificationTemplate(
        this.session.fullName,
        this.code
      );

      await this.mail.viaNodemailer({ ...mailOptions, to: this.session.email });
    }

    res.setHeader("Authorization", this.token);
    return res.status(status.CREATED).json({
      success: true,
      message: `Registration successful. Verify your email with the code that was sent to ${obscureEmail(this.session.email || this.session.contact.email)}`,
    });
  };

  /**
   * Handles verification of email for `personal`, `company`, `admin`, and `vendor` account types after signup
   * @route {POST} /api/v1/auth/verify-email
   * @access public
   */
  public verifyEmail = async (req: CustomRequest, res: Response) => {
    const { verification_code } = req.body;

    const { data, error } = verifyAuthorization(
      req,
      "That code was valid for 1 hour. Please try again."
    );

    if (error) sendError.unauthorizationError(error);

    if (typeof data !== "string") {
      switch (data.account_type) {
        case accounts.PERSONAL:
        case accounts.VENDOR:
        case accounts.ADMIN:
          const u_doc = await this.services.userService.authenticateEmail({
            ...data,
            verification_code,
          });

          this.token = u_doc.createAccessToken();
          this.session = u_doc;
          break;

        case accounts.COMPANY:
          const c_doc = await this.services.companyAccService.authenticateEmail(
            {
              ...data,
              verification_code,
            }
          );

          this.token = c_doc.createAccessToken();
          this.session = c_doc;
          break;

        default:
          sendError.BadRequestError("Provided account type is not supported");
          break;
      }
    }

    res.setHeader("Authorization", this.token);
    return res.status(status.OK).json({
      success: true,
      message: "Email verification successful",
      data: { user: this.session },
    });
  };

  /**
   * Handles user login for `personal`, `company`, `admin`, and `vendor` account types
   * @route {POST} /api/v1/auth/login
   * @access public
   */
  public logIn = async (req: CustomRequest, res: Response) => {
    const payload = req.body;

    switch (payload.account_type) {
      case accounts.PERSONAL:
      case accounts.VENDOR:
      case accounts.ADMIN:
        const u_doc = await this.services.userService.authenticate(payload);

        const accessTokenExpiresIn =
          u_doc.account_type === accounts.ADMIN ? timeIn.minutes[5] : null;

        this.token = u_doc.createAccessToken(accessTokenExpiresIn);
        this.session = u_doc;

        break;

      case accounts.COMPANY:
        const c_doc =
          await this.services.companyAccService.authenticate(payload);

        this.token = c_doc.createAccessToken();
        this.session = c_doc;
        break;

      default:
        sendError.BadRequestError("Provided account type is not supported");
        break;
    }

    // Check if email of user trying to login is verified. If it is not yet verified, mail them a verification code instead,else log them in.
    if (!this.session.verified_email) {
      const { code, email, token } =
        this.session.createEmailVerificationToken();

      if (this.session.account_type === accounts.COMPANY) {
        const mailOptions = template.company.emailVerificationCompanyTemplate(
          this.session.company_name,
          code
        );

        await this.mail.viaNodemailer({
          ...mailOptions,
          to: email,
        });
      } else {
        const mailOptions = template.others.emailVerificationResendTemplate(
          this.session.fullName,
          code
        );

        await this.mail.viaNodemailer({
          ...mailOptions,
          to: email,
        });
      }

      res.setHeader("Authorization", token);
      return res.status(status.FORBIDDEN).json({
        success: false,
        message: `Your email has not been verified. Use the code that was sent to ${obscureEmail(this.session.email || this.session.contact.email)}`,
      });
    }

    // set cookies, for web-based admin accounts
    if (this.session?.account_type === accounts.ADMIN) {
      const refreshTokenExpiresIn = timeIn.hours[1];

      const refresh_token = this.session.createAccessToken(
        refreshTokenExpiresIn
      );

      this.session.refresh_token = refresh_token;
      await this.session.save();

      res.cookie("refresh_token", refresh_token, {
        secure: true,
        httpOnly: true,
        sameSite: "none",
        maxAge: refreshTokenExpiresIn,
      });
    }

    res.setHeader("Authorization", this.token);
    return res.status(status.OK).json({
      success: true,
      message: "Login successful",
      data: { user: this.session },
    });
  };

  /**
   * Handles initialization of request to reset password for `personal`, `company`, `admin`, and `vendor` account types
   * @route {POST} /api/v1/auth/forgot-password
   * @access public
   */
  public forgotPassword = async (req: CustomRequest, res: Response) => {
    const { email, account_type } = req.body;

    switch (account_type) {
      case accounts.PERSONAL:
      case accounts.VENDOR:
      case accounts.ADMIN:
        const u_doc = await this.services.userService.findByEmail(email);

        const a_reset_data = u_doc.createResetPasswordToken();

        this.session = u_doc;
        this.code = a_reset_data.code;
        this.token = a_reset_data.token;
        break;

      case accounts.COMPANY:
        const c_doc = await this.services.companyAccService.findByEmail(email);

        const c_reset_data = c_doc.createResetPasswordToken();

        this.session = c_doc;
        this.code = c_reset_data.code;
        this.token = c_reset_data.token;
        break;

      default:
        sendError.BadRequestError("Provided account type is not supported");
        break;
    }

    if (this.session.account_type === accounts.COMPANY) {
      const mailOptions = template.company.resetPasswordCompanyTemplate(
        this.code
      );

      await this.mail.viaNodemailer({
        ...mailOptions,
        to: this.session.contact.email,
      });
    } else {
      const mailOptions = template.others.resetPasswordTemplate(
        this.session.fullName,
        this.code
      );

      await this.mail.viaNodemailer({ ...mailOptions, to: this.session.email });
    }

    res.setHeader("Authorization", this.token);
    return res.status(status.OK).json({
      success: true,
      message: `A code has been sent to ${obscureEmail(this.session.email || this.session.contact.email)}`,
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

          this.session = u_doc;
          break;

        case accounts.COMPANY:
          const c_doc = await this.services.companyAccService.resetPassword({
            ...data,
            ...payload,
          });

          this.session = c_doc;
          break;

        default:
          sendError.BadRequestError("Provided account type is not supported");
          break;
      }
    }

    if (this.session.account_type === accounts.COMPANY) {
      const mailOptions = template.company.newPasswordSuccessCompanyTemplate(
        this.session.company_name
      );

      await this.mail.viaNodemailer({
        ...mailOptions,
        to: this.session.contact.email,
      });
    } else {
      const mailOptions = template.others.newPasswordSuccessTemplate(
        this.session.fullName
      );

      await this.mail.viaNodemailer({ ...mailOptions, to: this.session.email });
    }

    res.setHeader("Authorization", this.session.createAccessToken());
    return res.status(status.OK).json({
      success: true,
      message: "Voila! Your password was changed successfully",
      data: { user: this.session },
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

          this.session = u_doc;
          this.code = u_reset_data.code;
          this.token = u_reset_data.token;
          break;

        case accounts.COMPANY:
          const c_doc = await this.services.companyAccService.findByEmail(
            data.email
          );

          const c_reset_data = c_doc.createResetPasswordToken();

          this.session = c_doc;
          this.code = c_reset_data.code;
          this.token = c_reset_data.token;
          break;

        default:
          sendError.BadRequestError("Provided account type is not supported");
          break;
      }
    }

    if (this.session.account_type === accounts.COMPANY) {
      const mailOptions = template.company.resetPasswordCompanyTemplate(
        this.code
      );

      await this.mail.viaNodemailer({
        ...mailOptions,
        to: this.session.contact.email,
      });
    } else {
      const mailOptions = template.others.resetPasswordTemplate(
        this.session.fullName,
        this.code
      );

      await this.mail.viaNodemailer({
        ...mailOptions,
        to: this.session.email,
      });
    }

    res.setHeader("Authorization", this.token);
    return res.status(status.OK).json({
      success: true,
      message: `A code has been sent to ${obscureEmail(this.session.email || this.session.contact.email)}`,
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

          this.session = u_doc;
          this.code = u_reset_data.code;
          this.token = u_reset_data.token;
          break;

        case accounts.COMPANY:
          const c_doc = await this.services.companyAccService.findByEmail(
            data.email
          );

          const c_reset_data = c_doc.createEmailVerificationToken();

          this.session = c_doc;
          this.code = c_reset_data.code;
          this.token = c_reset_data.token;
          break;

        default:
          sendError.BadRequestError("Provided account type is not supported");
          break;
      }
    }

    if (this.session.account_type === accounts.COMPANY) {
      const mailOptions = template.company.emailVerificationCompanyTemplate(
        this.session.company_name,
        this.code
      );

      await this.mail.viaNodemailer({
        ...mailOptions,
        to: this.session.contact.email,
      });
    } else {
      const mailOptions = template.others.emailVerificationResendTemplate(
        this.session.fullName,
        this.code
      );

      await this.mail.viaNodemailer({
        ...mailOptions,
        to: this.session.email,
      });
    }

    res.setHeader("Authorization", this.token);
    return res.status(status.OK).json({
      success: true,
      message: `A code has been sent to ${obscureEmail(this.session.email || this.session.contact.email)}`,
    });
  };
}

/** Auth route handlers */
export const controller = new AuthController();
