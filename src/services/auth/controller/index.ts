import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import { CompanyAccService, companyAccService } from "../../company";
import { PersonalAccService, personalAccService } from "../../personal";
import { VendorAccService, vendorAccService } from "../../vendor";
import { AdminAccService, adminAccService } from "../../admin";

import {
  Email,
  obscureEmail,
  sendError,
  verifyAuthorization,
  template,
} from "../../../library";

import { accounts } from "../../../config";

import { CustomRequest } from "../../../types";

class AuthController {
  private services: {
    personalAccService: PersonalAccService;
    companyAccService: CompanyAccService;
    vendorAccService: VendorAccService;
    adminAccService: AdminAccService;
  };

  private mail: Email;
  private token: string | null;
  private code: string | number | null;
  private session: any;

  constructor() {
    this.services = {
      companyAccService: companyAccService,
      personalAccService: personalAccService,
      vendorAccService: vendorAccService,
      adminAccService: adminAccService,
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

      // PERSONAL ACCOUNT REGISTRATION
      case accounts.PERSONAL:
        // step 1: create a new personal account
        const newPersonalAcc =
          await this.services.personalAccService.createAccount(payload);

        // step 2: create email verification token, and extract verification code, and email
        const p_data = newPersonalAcc.createEmailVerificationToken();

        this.session = newPersonalAcc;
        this.code = p_data.code;
        this.token = p_data.token;
        break;

      // VENDOR ACCOUNT REGISTRATION
      case accounts.VENDOR:
        // step 1: create a new vendor account
        const newVendorAcc =
          await this.services.vendorAccService.createAccount(payload);

        // step 2: create email verification token, and extract verification code, and email
        const v_data = newVendorAcc.createEmailVerificationToken();

        this.session = newVendorAcc;
        this.token = v_data.token;
        this.code = v_data.code;
        break;

      // ADMIN ACCOUNT REGISTRATION
      case accounts.ADMIN:
        // step 1: create a new admin account
        const newAdminAcc =
          await this.services.adminAccService.createAccount(payload);

        // step 2: create email verification token, and extract verification code, and email
        const a_data = newAdminAcc.createEmailVerificationToken();

        this.session = newAdminAcc;
        this.token = a_data.token;
        this.code = a_data.code;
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

    const { data, error } = verifyAuthorization(req);

    if (error) sendError.unauthorizationError(error);

    if (typeof data !== "string") {
      switch (data.account_type) {
        case accounts.ADMIN:
          const a_doc = await this.services.adminAccService.authenticateEmail({
            ...data,
            verification_code,
          });

          this.token = a_doc.createAccessToken();
          this.session = a_doc;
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

        case accounts.VENDOR:
          const v_doc = await this.services.vendorAccService.authenticateEmail({
            ...data,
            verification_code,
          });

          this.token = v_doc.createAccessToken();
          this.session = v_doc;
          break;

        case accounts.PERSONAL:
          const p_doc =
            await this.services.personalAccService.authenticateEmail({
              ...data,
              verification_code,
            });

          this.token = p_doc.createAccessToken();
          this.session = p_doc;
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
      case accounts.ADMIN:
        const a_doc = await this.services.adminAccService.authenticate(payload);

        this.token = a_doc.createAccessToken();
        this.session = a_doc;
        break;

      case accounts.PERSONAL:
        const p_doc =
          await this.services.personalAccService.authenticate(payload);

        this.token = p_doc.createAccessToken();
        this.session = p_doc;
        break;

      case accounts.COMPANY:
        const c_doc =
          await this.services.companyAccService.authenticate(payload);

        this.token = c_doc.createAccessToken();
        this.session = c_doc;
        break;

      case accounts.VENDOR:
        const v_doc =
          await this.services.vendorAccService.authenticate(payload);

        this.token = v_doc.createAccessToken();
        this.session = v_doc;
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
      case accounts.ADMIN:
        const a_doc = await this.services.adminAccService.findByEmail(email);

        const a_reset_data = a_doc.createResetPasswordToken();

        this.session = a_doc;
        this.code = a_reset_data.code;
        this.token = a_reset_data.token;
        break;

      case accounts.PERSONAL:
        const p_doc = await this.services.personalAccService.findByEmail(email);

        const p_reset_data = p_doc.createResetPasswordToken();

        this.session = p_doc;
        this.code = p_reset_data.code;
        this.token = p_reset_data.token;
        break;

      case accounts.COMPANY:
        const c_doc = await this.services.companyAccService.findByEmail(email);

        const c_reset_data = c_doc.createResetPasswordToken();

        this.session = c_doc;
        this.code = c_reset_data.code;
        this.token = c_reset_data.token;
        break;

      case accounts.VENDOR:
        const v_doc = await this.services.vendorAccService.findByEmail(email);

        const v_reset_data = v_doc.createResetPasswordToken();

        this.session = v_doc;
        this.code = v_reset_data.code;
        this.token = v_reset_data.token;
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

    const { data, error } = verifyAuthorization(req);

    if (error) sendError.unauthorizationError(error);

    if (typeof data !== "string") {
      switch (data.account_type) {
        case accounts.ADMIN:
          const a_token =
            await this.services.adminAccService.verifyPasswordResetCode({
              ...data,
              ...payload,
            });

          this.token = a_token;
          break;

        case accounts.COMPANY:
          const c_token =
            await this.services.companyAccService.verifyPasswordResetCode({
              ...data,
              ...payload,
            });

          this.token = c_token;
          break;

        case accounts.VENDOR:
          const v_token =
            await this.services.vendorAccService.verifyPasswordResetCode({
              ...data,
              ...payload,
            });

          this.token = v_token;
          break;

        case accounts.PERSONAL:
          const p_token =
            await this.services.personalAccService.verifyPasswordResetCode({
              ...data,
              ...payload,
            });

          this.token = p_token;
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
        case accounts.ADMIN:
          const a_doc = await this.services.adminAccService.resetPassword({
            ...data,
            ...payload,
          });

          this.session = a_doc;
          break;

        case accounts.COMPANY:
          const c_doc = await this.services.companyAccService.resetPassword({
            ...data,
            ...payload,
          });

          this.session = c_doc;
          break;

        case accounts.VENDOR:
          const v_doc = await this.services.vendorAccService.resetPassword({
            ...data,
            ...payload,
          });

          this.session = v_doc;
          break;

        case accounts.PERSONAL:
          const p_doc = await this.services.personalAccService.resetPassword({
            ...data,
            ...payload,
          });

          this.session = p_doc;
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
        case accounts.ADMIN:
          const a_doc = await this.services.adminAccService.findByEmail(
            data.email
          );

          const a_reset_data = a_doc.createResetPasswordToken();

          this.session = a_doc;
          this.code = a_reset_data.code;
          this.token = a_reset_data.token;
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

        case accounts.VENDOR:
          const v_doc = await this.services.vendorAccService.findByEmail(
            data.email
          );

          const v_reset_data = v_doc.createResetPasswordToken();

          this.session = v_doc;
          this.code = v_reset_data.code;
          this.token = v_reset_data.token;
          break;

        case accounts.PERSONAL:
          const p_doc = await this.services.personalAccService.findByEmail(
            data.email
          );

          const p_reset_data = p_doc.createResetPasswordToken();

          this.session = p_doc;
          this.code = p_reset_data.code;
          this.token = p_reset_data.token;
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
        case accounts.ADMIN:
          const a_doc = await this.services.adminAccService.findByEmail(
            data.email
          );

          const a_reset_data = a_doc.createEmailVerificationToken();

          this.session = a_doc;
          this.code = a_reset_data.code;
          this.token = a_reset_data.token;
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

        case accounts.VENDOR:
          const v_doc = await this.services.vendorAccService.findByEmail(
            data.email
          );

          const v_reset_data = v_doc.createEmailVerificationToken();

          this.session = v_doc;
          this.code = v_reset_data.code;
          this.token = v_reset_data.token;
          break;

        case accounts.PERSONAL:
          const p_doc = await this.services.personalAccService.findByEmail(
            data.email
          );

          const p_reset_data = p_doc.createEmailVerificationToken();

          this.session = p_doc;
          this.code = p_reset_data.code;
          this.token = p_reset_data.token;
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
