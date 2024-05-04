import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import {
  CompanyAccount,
  ICompanyModel,
  CompanyService,
  companyService,
} from "../../company";

import { IRiderModel } from "../../rider/database/interface";
import { Rider } from "../../rider/database/model";

import {
  IPersonalModel,
  PersonalAccService,
  PersonalAccount,
  personalAccService,
} from "../../personal";

import {
  Email,
  accounts,
  emailVerificationTemplate,
  obscureEmail,
  sendError,
} from "../../../library";

import { CustomRequest } from "../../../types";

class AuthController {
  private models: {
    personalAccModel: IPersonalModel;
    companyAccModel: ICompanyModel;
    riderAccModel: IRiderModel;
  };

  private services: {
    personalAccService: PersonalAccService;
    companyAccService: CompanyService;
    // riderAccService: IRiderModel;
  };

  private mail: Email;

  private email: string | null;

  private mailOptions: {
    subject: string;
    text: string;
    html: string;
  } | null;

  constructor() {
    this.models = {
      personalAccModel: PersonalAccount,
      companyAccModel: CompanyAccount,
      riderAccModel: Rider,
    };

    this.services = {
      companyAccService: companyService,
      personalAccService: personalAccService,
    };

    this.mail = new Email();
    this.email = null;
  }

  /**
   * Handles registration of the various accounts including `personal`, `company`, `admin`, `rider`, and `vendor` accounts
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
    }

    return res.status(status.CREATED).json({
      success: true,
      message: `Registration successful. Verify your email with the code that was sent to ${obscureEmail(this.email)}`,
    });
  };
}
