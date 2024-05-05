import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import { CompanyAccService, companyAccService } from "../../company";
import { PersonalAccService, personalAccService } from "../../personal";
import { VendorAccService, vendorAccService } from "../../vendor";
import { AdminAccService, adminAccService } from "../../admin";

import {
  Email,
  emailVerificationTemplate,
  obscureEmail,
  sendError,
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
  private mailOptions: Omit<MailOptions, "to"> | null;

  constructor() {
    this.services = {
      companyAccService: companyAccService,
      personalAccService: personalAccService,
      vendorAccService: vendorAccService,
      adminAccService: adminAccService,
    };

    this.mail = new Email();
    this.email = null;
    this.mailOptions = null;
  }

  /**
   * Handles registration of the various accounts including `personal`, `company`, `admin`, and `vendor` accounts
   * @route {POST} /api/v1/auth/sign-up
   * @access public
   */
  public signUp = async (req: CustomRequest, res: Response) => {
    const payload = req.body;

    // Check for account types and make registrations based on it.
    switch (payload?.account_type) {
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

        // step 5: send jwt token via the response Authorization headers
        res.setHeader("Authorization", c_data.token);

        // step 6: set "this" email to the company email, so it can be sent along with response
        this.email = c_data.email;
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

        // step 5: send jwt token via the response Authorization headers
        res.setHeader("Authorization", p_data.token);

        // step 6: set "this" email to the user email, so it can be sent along with response
        this.email = newCompanyAcc.contact.email;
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

        // step 5: send jwt token via the response Authorization headers
        res.setHeader("Authorization", v_data.token);

        // step 6: set "this" email to the account's email, so it can be sent along with response
        this.email = v_data.email;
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

        // step 5: send jwt token via the response Authorization headers
        res.setHeader("Authorization", a_data.token);

        // step 6: set "this" email to the account's email, so it can be sent along with response
        this.email = a_data.email;
        break;

      default:
        sendError.BadRequestError("Provided account type is not supported");
        break;
    }

    return res.status(status.CREATED).json({
      success: true,
      message: `Registration successful. Verify your email with the code that was sent to ${obscureEmail(this.email)}`,
    });
  };
}

/** Auth route handlers */
export const controller = new AuthController();
