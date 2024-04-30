import { Document, HydratedDocument, Model } from "mongoose";

import { RiderDoc } from "../../../rider/database/interface";

interface CompanyAddress {
  /** Country located */
  country: string;

  /** State located */
  state: string;

  /** City located */
  city: string;

  /** Postal code*/
  postal_code: string;

  /** Plain text name or label of address
   * @example "No. 12 Sheik'Handam Avenue, Gwagwalada, Abuja."
   */
  name: string;
}

interface Contact {
  /** Contact email */
  email: string;

  /** Array of contact phone numbers */
  phone: string[];

  /** Array of company contact addresses */
  addresses: CompanyAddress[];
}

/** Interface describing the `Company` schema */
export interface ICompany {
  /** Name of company */
  company_name: string;

  /** Company's contact info */
  contact: Contact;

  /** Url to company's logo */
  logo: string;

  /** Brief overview/highlight of company */
  about: string;

  /** Email verification status. If email is not verified, their accounts cannot be accessed */
  verified_email: boolean;

  /** Company account password */
  password: string;

  /** Activity status of company account */
  status: "suspended" | "active";

  /** Array of `riders` registered under this company */
  riders: RiderDoc[];

  /** Status checking agreement to terms of service */
  terms_of_service: boolean;

  /** Role */
  role: "company";
}

/** Interface describing custom methods associated with the `Company` model */
export interface ICompanyMethods {
  /** Verifies the provided password by comparing it with the password of the user. */
  verifyPassword: (candidatePassword: string) => Promise<boolean>;

  /** Creates and returns a `jwt` access token encoded with `userId` and `role` properties */
  createAccessToken: (expiresAt?: number) => string;

  /** Creates and returns a `jwt` token encoded with the `email`, `code`, `role`, and `expiresAt` properties that will be sent when there's a request to reset a forgotten password.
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
    role: string;
  };

  /** Creates and returns a `jwt` token encoded with the `email`, `code`, and `role` properties which is required to be sent along when there's a request to verify a company's email */
  createEmailVerificationToken: (maxLength?: number) => {
    code: number;
    token: string;
    email: string;
    role: string;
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

  /** Finds all company by their `status` */
  findAllByStatus(
    status: "suspended" | "active"
  ): Promise<HydratedDocument<ICompany, ICompanyMethods>>[];
}

/** Interface describing the `Comapny` mongo document */
export interface CompanyDoc extends Document<{}, {}, ICompany> {}
