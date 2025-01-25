import { Document, HydratedDocument, Model, Types } from "mongoose";

import {
  AccountTypes,
  TUserRoles,
  IAddress,
  Virtuals,
} from "../../../../types";

export interface IAgent {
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

  /** agent under admin is registered. Mostly for the purpose of population. */
  admin: Types.ObjectId;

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
  account_type: Omit<AccountTypes, "company" | "rider" | "vendor">;

  /** Roles */
  roles: TUserRoles[];

  /** Rider is assigned a default dummy address. This property checks if it's true or false. After rider creation, it is expected that a request be made immediately to update rider's address, then this becomes false */
  defaultAddress: boolean;

  /** About user */
  bio: string;

  /** PromoCode of user */
  promoCode: string;

  /** Array of addresses associated with a user */
  addresses: IAddress[];

  /** Refresh token - for admins */
  refresh_token: string;

  /** Status checking terms and conditions of service */
  terms_of_service: boolean;
}

/** Interface describing custom methods associated with the `User` model */
export interface IAgentMethods {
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
    account_type: Omit<AccountTypes, "company" | "rider" | "user" | "vendor">;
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
    account_type: Omit<AccountTypes, "company" | "rider" | "user" | "vendor">;
  };

}

/** Interface describing the `User` model
 * @description Defines custom `static` methods on `User` model
 */
export interface IAgentModel extends Model<IAgent, {}, IAgentMethods, Virtuals> {
  /** Finds a user by their email */
  findByEmail(email: string): Promise<HydratedDocument<IAgent, IAgentMethods>>;

  /** Finds users by a specific referrer */
  findByAllByReferrer(
    referrer: string
  ): Promise<HydratedDocument<IAgent, IAgentMethods>>[];
}

export interface AgentDoc extends Document<{}, {}, IAgent> {}
