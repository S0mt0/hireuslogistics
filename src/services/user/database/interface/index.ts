import { Document, HydratedDocument, Model, ObjectId } from "mongoose";

import { IProduct } from "../../../../services/product/database/interface";
import { Business } from "../../../../types";
import { AddressDoc } from "../../address/interface";

export interface IUser {
  first_name: string;
  last_name: string;
  avatar: string;
  stateOfResidence: string;
  email: string;
  location: string;
  verified: boolean;
  phone: string;
  gender: "male" | "female";
  password: string;
  account_type: "personal" | "vendor";
  business_name: string;
  business_category: Business;
  other_category: string;
  products: IProduct[];
  slug: string;
  referrer: string;
  addresses: AddressDoc[];
  terms_of_service: boolean;
}

export interface IUserMethods {
  /** Verifies the provided password by comparing it with the password of the user. */
  verifyPassword: (candidatePassword: string) => Promise<boolean>;

  /** Creates and returns a `jwt` access token encoded with the `userId` property */
  createAccessToken: (expiresAt?: number) => string;

  /** Creates and returns a `jwt` token encoded with the `email`, `code`, and `expiresAt` properties that will be sent when there's a request to reset a forgotten password. */
  createResetPasswordToken: (
    length?: number,
    expiresAt?: number
  ) => {
    code: number;
    expiresAt: number;
    token: string;
    email: string;
  };

  /** Creates and returns a `jwt` token encoded with the `email`, `code`, and `username` properties which is required to be sent along when there's a request to verify a user's email */
  createEmailVerificationToken: (maxLength?: number) => {
    code: number;
    token: string;
    email: string;
    username: string;
  };
}

export interface IUserModel extends Model<IUser, {}, IUserMethods> {
  /** Finds a user by their email */
  findByEmail(email: string): Promise<HydratedDocument<IUser, IUserMethods>>;

  /** Finds a user by their slug */
  findBySlug(slug: string): Promise<HydratedDocument<IUser, IUserMethods>>;

  /** Finds a user by their referrer */
  findByReferrer(
    referrer: string
  ): Promise<HydratedDocument<IUser, IUserMethods>>;
}

export interface UserDoc extends Document<{}, {}, IUser> {}
