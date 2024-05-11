import { Document, HydratedDocument, Model } from "mongoose";

import { AccountTypes, IAddress, TUserRoles } from "../../../../types";

/** Interface describing a `Admin` account schema */
export interface IAdmin {
  /** Admin's first name */
  first_name: string;

  /** Admin's last name */
  last_name: string;

  /** Url to avatar of admin */
  avatar: string;

  /** Admin's email */
  email: string;

  /** Email verification status. If email is not verified, their accounts cannot be accessed */
  verified_email: boolean;

  /** Admin's phone number */
  phone: string[];

  /** Gender */
  gender: "male" | "female";

  /** Admin's login password */
  password: string;

  /** Account type */
  account_type: "admin";

  /** Roles */
  roles: TUserRoles[];

  /** About admin */
  bio: string;

  /** Array of addresses associated with an admin user */
  addresses: IAddress[];
}

export interface Virtuals {
  /** ( *virtual* ) Full name retrieved by concatinating `first_name` and `last_name` */
  fullName: string;
}

/** Interface describing custom methods associated with the `Admin` model */
export interface IAdminMethods {
  /** Verifies the provided password by comparing it with the password of the admin. */
  verifyPassword: (candidatePassword: string) => Promise<boolean>;

  /** Creates and returns a `jwt` access token encoded with the `userId`, `account_type`, and `roles` property */
  createAccessToken: (expiresAt?: number | string) => string;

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
   * @param maxLength The maximum length of the code generated. Defaults to 4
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

/** Interface describing the `Admin` model
 * @description Defines custom `static` methods on `Admin` model
 */
export interface IAdminModel
  extends Model<IAdmin, {}, IAdminMethods, Virtuals> {
  /** Finds a admin by their email */
  findByEmail(email: string): Promise<HydratedDocument<IAdmin, IAdminMethods>>;
}

export interface AdminDoc extends Document<{}, {}, IAdmin> {}
