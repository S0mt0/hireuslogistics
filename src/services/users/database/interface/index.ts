import { Document, HydratedDocument, Model, Types } from "mongoose";

import {
  Business,
  AccountTypes,
  TUserRoles,
  IAddress,
  Virtuals,
} from "../../../../types";
import { ProductDoc } from "../../../product/database/interface";

export interface IUser {
  /** Google userId */
  googleId: string;

  /** User's first name */
  first_name: string;

  /** User's last name */
  last_name: string;

  /** Url to avatar of user */
  avatarUrl: string;

  /** User's state of residence */
  state_of_residence: string;

  /** User's email */
  email: string;

  /** Email verification status. If email is not verified, their accounts cannot be accessed */
  verified_email: boolean;

  /** User's phone numbers */
  phone: string[];

  /** Gender */
  gender: "male" | "female";

  /** User's login password */
  password: string;

  /** User account status */
  status: "suspended" | "active";

  /** When user account gets suspended */
  suspendedAt: Date | null;

  /** Date when a user account should resume from suspension */
  unsuspendAt: Date | null;

  /** Warning counts after a user faults */
  defaultCount: number;

  /** Account type */
  account_type: Omit<AccountTypes, "company" | "rider">;

  /** Roles */
  roles: TUserRoles[];

  /** About user */
  bio: string;

  /** Refferer of user */
  referrer: string;

  /** Unique code used to invite other users. This code will be associated to each user */
  referrer_code: string;

  /** PromoCode of user */
  promoCode: string;

  /** Array of addresses associated with a user */
  addresses: IAddress[];

  /** Name of business */
  business_name: string;

  /** Category of business */
  business_category: Business;

  /** Other business categories */
  other_category: string;

  /** Refresh token - for admins */
  refresh_token: string;

  /** Array of products sold by user */
  products: ProductDoc[];

  /** Number of notifications sent so far */
  notification_count: number;

  /** Status checking terms and conditions of service */
  terms_of_service: boolean;

  subscription: {
    subscriptionId: string;
    plan: "monthly" | "annual";
    subscribedAt: Date | null;
    expiresAt: Date | null;
    active: boolean;
    discount: string;
  } | null;
}

/** Interface describing custom methods associated with the `User` model */
export interface IUserMethods {
  /** Verifies the provided password by comparing it with the password of the user. */
  verifyPassword: (candidatePassword: string) => Promise<boolean>;

  /** Creates and returns a `jwt` access token encoded with the `userId`, `roles` and `account_type` property */
  createAccessToken: (expiresAt?: number | string | undefined) => string;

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
    account_type: Omit<AccountTypes, "company" | "rider">;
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
    account_type: Omit<AccountTypes, "company" | "rider">;
  };

  /** Check for user's subscription status and updates accordingly if it's due */
  _updateSubscriptionStatus: () => Promise<void>;
}

/** Interface describing the `User` model
 * @description Defines custom `static` methods on `User` model
 */
export interface IUserModel extends Model<IUser, {}, IUserMethods, Virtuals> {
  /** Finds a user by their email */
  findByEmail(email: string): Promise<HydratedDocument<IUser, IUserMethods>>;

  /** Finds users by a specific referrer */
  findByAllByReferrer(
    referrer: string
  ): Promise<HydratedDocument<IUser, IUserMethods>>[];
}

export interface UserDoc extends Document<{}, {}, IUser> {}
