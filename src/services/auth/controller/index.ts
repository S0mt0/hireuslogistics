import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";
import { Document } from "mongoose";

import { CompanyAccService, companyAccService } from "../../company";
import { PersonalAccService, personalAccService } from "../../personal";
import { VendorAccService, vendorAccService } from "../../vendor";
import { AdminAccService, adminAccService } from "../../admin";

import {
  Email,
  emailVerificationResendTemplate,
  emailVerificationTemplate,
  obscureEmail,
  sendError,
  verifyAuthorization,
} from "../../../library";
import { accounts } from "../../../config";

import { CustomRequest, MailOptions } from "../../../types";

class AuthController {
  private services: {
    personalAccService: PersonalAccService;
    companyAccService: CompanyAccService;
    vendorAccService: VendorAccService;
    adminAccService: AdminAccService;
  };

  private mail: Email;
  private email: string | null;
  private token: string | null;
  private mailOptions: Omit<MailOptions, "to"> | null;
  private session: any;

  constructor() {
    this.services = {
      companyAccService: companyAccService,
      personalAccService: personalAccService,
      vendorAccService: vendorAccService,
      adminAccService: adminAccService,
    };

    this.mail = new Email();
    this.email = null;
    this.token = null;
    this.mailOptions = null;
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

        //   step 3: extract email template for a newly created company account
        this.mailOptions = emailVerificationTemplate(
          newCompanyAcc.company_name,
          c_data.code
        );

        // step 4: send onboarding email containing verification code
        await this.mail.viaNodemailer({
          ...this.mailOptions,
          to: c_data.email,
        });

        this.email = c_data.email;
        this.token = c_data.token;
        break;

      // PERSONAL ACCOUNT REGISTRATION
      case accounts.PERSONAL:
        // step 1: create a new personal account
        const newPersonalAcc =
          await this.services.personalAccService.createAccount(payload);

        // step 2: create email verification token, and extract verification code, and email
        const p_data = newPersonalAcc.createEmailVerificationToken();

        //   step 3: extract email template for a newly created personal account
        this.mailOptions = emailVerificationTemplate(
          newPersonalAcc.fullName,
          p_data.code
        );

        // step 4: send onboarding email containing verification code
        await this.mail.viaNodemailer({
          ...this.mailOptions,
          to: p_data.email,
        });

        this.email = p_data.email;
        this.token = p_data.token;
        break;

      // VENDOR ACCOUNT REGISTRATION
      case accounts.VENDOR:
        // step 1: create a new vendor account
        const newVendorAcc =
          await this.services.vendorAccService.createAccount(payload);

        // step 2: create email verification token, and extract verification code, and email
        const v_data = newVendorAcc.createEmailVerificationToken();

        //   step 3: extract email template for a newly created vendor account
        this.mailOptions = emailVerificationTemplate(
          newVendorAcc.fullName,
          v_data.code
        );

        // step 4: send onboarding email containing verification code
        await this.mail.viaNodemailer({
          ...this.mailOptions,
          to: v_data.email,
        });

        this.email = v_data.email;
        this.token = v_data.token;
        break;

      // ADMIN ACCOUNT REGISTRATION
      case accounts.ADMIN:
        // step 1: create a new admin account
        const newAdminAcc =
          await this.services.adminAccService.createAccount(payload);

        // step 2: create email verification token, and extract verification code, and email
        const a_data = newAdminAcc.createEmailVerificationToken();

        //   step 3: extract email template for a newly created admin account
        this.mailOptions = emailVerificationTemplate(
          newAdminAcc.fullName,
          a_data.code
        );

        // step 4: send onboarding email containing verification code
        await this.mail.viaNodemailer({
          ...this.mailOptions,
          to: a_data.email,
        });

        this.email = a_data.email;
        this.token = a_data.token;
        break;

      default:
        sendError.BadRequestError("Provided account type is not supported");
        break;
    }

    res.setHeader("Authorization", this.token);
    return res.status(status.CREATED).json({
      success: true,
      message: `Registration successful. Verify your email with the code that was sent to ${obscureEmail(this.email)}`,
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
          const a_acc = await this.services.adminAccService.authenticateEmail({
            ...data,
            verification_code,
          });

          this.token = a_acc.createAccessToken();
          this.session = a_acc;
          break;

        case accounts.COMPANY:
          const c_acc = await this.services.companyAccService.authenticateEmail(
            {
              ...data,
              verification_code,
            }
          );

          this.token = c_acc.createAccessToken();
          this.session = c_acc;
          break;

        case accounts.VENDOR:
          const v_acc = await this.services.vendorAccService.authenticateEmail({
            ...data,
            verification_code,
          });

          this.token = v_acc.createAccessToken();
          this.session = v_acc;
          break;

        case accounts.PERSONAL:
          const p_acc =
            await this.services.personalAccService.authenticateEmail({
              ...data,
              verification_code,
            });

          this.token = p_acc.createAccessToken();
          this.session = p_acc;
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
        const a_acc = await this.services.adminAccService.authenticate(payload);

        this.token = a_acc.createAccessToken();
        this.session = a_acc;
        break;

      case accounts.PERSONAL:
        const p_acc =
          await this.services.personalAccService.authenticate(payload);

        this.token = p_acc.createAccessToken();
        this.session = p_acc;
        break;

      case accounts.COMPANY:
        const c_acc =
          await this.services.companyAccService.authenticate(payload);

        this.token = c_acc.createAccessToken();
        this.session = c_acc;
        break;

      case accounts.VENDOR:
        const v_acc =
          await this.services.vendorAccService.authenticate(payload);

        this.token = v_acc.createAccessToken();
        this.session = v_acc;
        break;

      default:
        sendError.BadRequestError("Provided account type is not supported");
        break;
    }

    if (!this.session.verified_email) {
      const { code, email, token, username } =
        this.session.createEmailVerificationToken();

      const mailOptions = emailVerificationResendTemplate(username, code);

      await this.mail.viaNodemailer({ ...mailOptions, to: email });

      res.setHeader("Authorization", token);
      return res.status(status.UNAUTHORIZED).json({
        success: false,
        message: `Your email has not been verified. Use the code that was sent to ${obscureEmail(email)}.`,
      });
    }

    res.setHeader("Authorization", this.token);
    return res.status(status.OK).json({
      success: true,
      message: "Login successful",
      data: { user: this.session },
    });
  };
}

/** Auth route handlers */
export const controller = new AuthController();
