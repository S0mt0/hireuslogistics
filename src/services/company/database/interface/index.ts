import { Document, HydratedDocument, Model } from "mongoose";

import { RiderDoc } from "../../../rider/database";
import { Contact, AccountTypes, TUserRoles } from "../../../../types";

/** Interface describing the `Company` schema */
export interface ICompany {
  /** Name of company */
  company_name: string;

  /** company id*/
  company_id: string;

  /** Company's contact info */
  contact: Contact;

  /** Url to company's logo */
  logoUrl: string;

  /** Brief overview/highlight of company */
  about: string;

  /** Email verification status. If email is not verified, their accounts cannot be accessed */
  verified_email: boolean;

  /** Company account password */
  password: string;

  /** Activity status of company account */
  status: "suspended" | "active";

  /** When user account gets suspended */
  suspendedAt: Date;

  /** Date when a user account should resume from suspension */
  unsuspendAt: Date;

  /** Warning counts after a company user faults */
  defaultCount: number;

  /** Status checking agreement to terms of service */
  terms_of_service: boolean;

  /** Account type */
  account_type: "company";

  /** Roles */
  roles: TUserRoles[];
}

/** Interface describing custom methods associated with the `Company` model */
export interface ICompanyMethods {
  /** Verifies the provided password by comparing it with the password of the user. */
  verifyPassword: (candidatePassword: string) => Promise<boolean>;

  /** Creates and returns a `jwt` access token encoded with `userId`, `roles` and `account_type` properties */
  createAccessToken: (expiresAt?: number | string | undefined) => string;

  /** Creates and returns a `jwt` token encoded with the `email`, `code`, `account_type`, and `expiresAt` properties that will be sent when there's a request to reset a forgotten password.
   * @param maxLength The maximum length of the code generated (i.e. number of digits)
   * @param expiresAt Code expiration time in `minutes`
   */
  createResetPasswordToken: (
    maxLength?: number,
    expiresAt?: number
  ) => {
    code: number;
    expiresAt: number;
    token: string;
    email: string;
    account_type: AccountTypes;
  };

  /** Creates and returns a `jwt` token encoded with the `email`, `code`, and `account_type` properties which is required to be sent along when there's a request to verify a company's email */
  createEmailVerificationToken: (
    maxLength?: number,
    exp?: string | number
  ) => {
    code: number;
    token: string;
    email: string;
    account_type: AccountTypes;
  };
}

/** Interface describing the `Comapny` model
 * @description Defines custom `static` methods on `Company` model
 */
export interface ICompanyModel extends Model<ICompany, {}, ICompanyMethods> {
  /** Finds a company by their contact email */
  findByEmail(
    email: string
  ): Promise<HydratedDocument<ICompany, ICompanyMethods>>;

  /** Finds a company by the company name */
  findByCompanyName(
    name: string
  ): Promise<HydratedDocument<ICompany, ICompanyMethods>>;

  /** Finds all company by their `status` */
  findAllByStatus(
    status: "suspended" | "active"
  ): Promise<HydratedDocument<ICompany, ICompanyMethods>>[];
}

/** Interface describing the `Comapny` mongo document */
export interface CompanyDoc extends Document<{}, {}, ICompany> {}
