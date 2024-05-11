import { Document, HydratedDocument, Model } from "mongoose";

import {
  Business,
  AccountTypes,
  TUserRoles,
  IAddress,
} from "../../../../types";
import { ProductDoc } from "../../../product/database/interface";

/** Interface describing a `Vendor` account schema */
export interface IVendor {
  /** Vendor's first name */
  first_name: string;

  /** Vendor's last name */
  last_name: string;

  /** Url to avatar of vendor */
  avatar: string;

  /** Vendor's state of residence */
  state_of_residence: string;

  /** Vendor's email */
  email: string;

  /** Email verification status. If email is not verified, their accounts cannot be accessed */
  verified_email: boolean;

  /** Vendor's phone number */
  phone: string[];

  /** Gender */
  gender: "male" | "female";

  /** Vendor's login password */
  password: string;

  /** Account type */
  account_type: "vendor";

  /** Roles */
  roles: TUserRoles[];

  /** About vendor */
  bio: string;

  /** Refferer of vendor */
  referrer: string;

  /** Array of addresses associated with a vendor account vendor */
  addresses: IAddress[];

  /** Name of business */
  business_name: string;

  /** Category of business */
  business_category: Business;

  /** Other business categories*/
  other_category: string;

  /** Array of products sold by vendor */
  products: ProductDoc[];

  /** Status checking terms and conditions of service */
  terms_of_service: boolean;
}

export interface Virtuals {
  /** ( *virtual* ) Full name retrieved by concatinating `first_name` and `last_name` */
  fullName: string;
}

/** Interface describing custom methods associated with the `Vendor` model */
export interface IVendorMethods {
  /** Verifies the provided password by comparing it with the password of the vendor. */
  verifyPassword: (candidatePassword: string) => Promise<boolean>;

  /** Creates and returns a `jwt` access token encoded with the `userId`, `roles` and `account_type` property */
  createAccessToken: (expiresAt?: number) => string;

  /** Creates and returns a `jwt` token encoded with the `email`, `code`, `token` `account_type`, and `expiresAt` properties that will be sent when there's a request to reset a forgotten password.
   * @param maxLength The maximum length of the code generated. Defaults to 4
   * @param expiresAt The lifespan of the code generated. Defaults to  15. Example: 1 = 1 minute, 15 = 15 minutes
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

  /** Creates and returns a `jwt` token encoded with the `email`, `code`, `token`, and `account_type` properties which is required to be sent along when there's a request to verify a admin's email
   * @param expiresAt The lifespan of the code generated. Defaults to  15. Example: 1 = 1 minute, 15 = 15 minutes
   */
  createEmailVerificationToken: (
    maxLength?: number,
    expiresAt?: number
  ) => {
    code: number;
    token: string;
    email: string;
    account_type: AccountTypes;
  };
}

/** Interface describing the `Vendor` model
 * @description Defines custom `static` methods on `Vendor` model
 */
export interface IVendorModel
  extends Model<IVendor, {}, IVendorMethods, Virtuals> {
  /** Finds a vendor by their email */
  findByEmail(
    email: string
  ): Promise<HydratedDocument<IVendor, IVendorMethods>>;

  /** Finds vendors by a specific referrer */
  findByAllByReferrer(
    referrer: string
  ): Promise<HydratedDocument<IVendor, IVendorMethods>>[];
}

export interface VendorDoc extends Document<{}, {}, IVendor> {}
