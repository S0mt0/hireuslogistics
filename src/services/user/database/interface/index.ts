import { Document, HydratedDocument, Model, ObjectId } from "mongoose";

import { IProduct } from "../../../../services/product/database/interface";
import { Business } from "../../../../types";
import { AddressDoc } from "../../address/interface";

export interface IUser {
  firstName: string;
  lastName: string;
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
  termsOfService: boolean;
}

export interface IUserMethods {
  verifyPassword: (candidatePassword: string) => Promise<boolean>;

  createAccessToken: (expiresAt?: number) => string;

  createResetPasswordToken: (
    length?: number,
    expiresAt?: number
  ) => {
    code: number;
    expiresAt: number;
    token: string;
    email: string;
  };

  createEmailVerificationToken: (length?: number) => {
    code: number;
    token: string;
    email: string;
    username: string;
  };
}

export interface IUserModel extends Model<IUser, {}, IUserMethods> {
  findByEmail(email: string): Promise<HydratedDocument<IUser, IUserMethods>>;

  findBySlug(slug: string): Promise<HydratedDocument<IUser, IUserMethods>>;

  findByReferrer(
    referrer: string
  ): Promise<HydratedDocument<IUser, IUserMethods>>;

  findByEmailIncludePassword(
    email: string
  ): Promise<HydratedDocument<IUser, IUserMethods>>;

  findByIdIncludePassword(
    _id: ObjectId
  ): Promise<HydratedDocument<IUser, IUserMethods>>;
}

export interface UserDoc extends Document<{}, {}, IUser> {}
