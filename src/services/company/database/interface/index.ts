import { Document, HydratedDocument, Model } from "mongoose";

import { RiderDoc } from "../../../rider/database/interface";

interface Contact {
  email: string;
  phone: string[];
  address: {
    country: string;
    state: string;
    city: string;
    postal_code: string;
    name: string;
  };
}

export interface ICompany {
  company_name: string;
  contact: Contact;
  avatar: string;
  about: string;
  verified: boolean;
  password: string;
  status: "suspended" | "active";
  slug: string;
  referrer: string;
  riders: RiderDoc[];
  terms_of_service: boolean;
}

export interface ICompanyMethods {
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

export interface ICompanyModel extends Model<ICompany, {}, ICompanyMethods> {
  /** Finds a user by their email */
  findByEmail(
    email: string
  ): Promise<HydratedDocument<ICompany, ICompanyMethods>>;

  /** Finds a user by their slug */
  findBySlug(
    slug: string
  ): Promise<HydratedDocument<ICompany, ICompanyMethods>>;

  /** Finds a user by their referrer */
  findByReferrer(
    referrer: string
  ): Promise<HydratedDocument<ICompany, ICompanyMethods>>;
}

export interface CompanyDoc extends Document<{}, {}, ICompany> {}
