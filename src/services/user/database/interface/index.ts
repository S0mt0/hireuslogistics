import { HydratedDocument, Model } from "mongoose";

import { IProduct } from "../../../../services/riders/database/interface";

type BusinessCategory =
  | "food & beverage"
  | "retail"
  | "health & beauty"
  | "home & garden"
  | "electronics"
  | "clothing & accessories"
  | "automotive"
  | "entertainment"
  | "sports & fitness"
  | "arts & craft"
  | "pets & animals"
  | "travel & tourism"
  | "professional services"
  | "financial services"
  | "education & training"
  | "events & occassions"
  | "real estate"
  | "technology & software"
  | "media & publishing"
  | "nonprofit & community services";

export interface IUser {
  _id?: string;
  firstName: string;
  lastName: string;
  avatar: string;
  stateOfResidence: string;
  email: string;
  verified: boolean;
  phone: string;
  gender: "male" | "female";
  address: string;
  password: string;
  account_type: "personal" | "vendor";
  business_name: string;
  business_category: BusinessCategory;
  products: IProduct[];
  slug: string;
  referrer: string;
  location: {
    type: string;
    coordinates: number[];
  };
  longitude: number;
  latitude: number;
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
    _id: string
  ): Promise<HydratedDocument<IUser, IUserMethods>>;
}
