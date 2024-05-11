import { Document, HydratedDocument, Model } from "mongoose";

import { AccountTypes, IAddress, TUserRoles } from "../../../../types";

/** Interface describing a `Personal` account schema */
export interface IPersonal {
  /** User's first name */
  first_name: string;

  /** User's last name */
  last_name: string;

  /** Url to avatar of user */
  avatar: string;

  /** User's state of residence */
  state_of_residence: string;

  /** User's email */
  email: string;

  /** Email verification status. If email is not verified, their accounts cannot be accessed */
  verified_email: boolean;

  /** User's phone number */
  phone: string[];

  /** Gender */
  gender: "male" | "female";

  /** User's login password */
  password: string;

  /** Account type */
  account_type: "personal";

  /** Roles */
  roles: TUserRoles[];

  /** About user */
  bio: string;

  /** Refferer of user */
  referrer: string;

  /** Array of addresses associated with a personal account user */
  addresses: IAddress[];

  /** Status checking terms and conditions of service */
  terms_of_service: boolean;
}

export interface Virtuals {
  /** ( *virtual* ) Full name retrieved by concatinating `first_name` and `last_name` */
  fullName: string;
}

/** Interface describing custom methods associated with the `Personal` model */
export interface IPersonalMethods {
  /** Verifies the provided password by comparing it with the password of the user. */
  verifyPassword: (candidatePassword: string) => Promise<boolean>;

  /** Creates and returns a `jwt` access token encoded with the `userId`, `roles` and `account_type` property */
  createAccessToken: (expiresAt?: number) => string;

  /** Creates and returns a `jwt` token encoded with the `email`, `token` `code`, `account_type`, and `expiresAt` properties that will be sent when there's a request to reset a forgotten password.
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

  /** Creates and returns a `jwt` token encoded with the `email`, `token`, `code`, and `account_type`, properties which is required to be sent along when there's a request to verify a user's email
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

/** Interface describing the `Personal` model
 * @description Defines custom `static` methods on `Personal` model
 */
export interface IPersonalModel
  extends Model<IPersonal, {}, IPersonalMethods, Virtuals> {
  /** Finds a user by their email */
  findByEmail(
    email: string
  ): Promise<HydratedDocument<IPersonal, IPersonalMethods>>;

  /** Finds users by a specific referrer */
  findByAllByReferrer(
    referrer: string
  ): Promise<HydratedDocument<IPersonal, IPersonalMethods>>[];
}

export interface PersonalDoc extends Document<{}, {}, IPersonal> {}
