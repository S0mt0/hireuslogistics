import { HydratedDocument, Model } from "mongoose";

export interface IUser {
  _id?: string;
  firstName: string;
  lastName: string;
  email: string;
  stateOfResidence: string;
  phone: string;
  gender: string;
  dob: Date;
  address: string;
  password: string;
  work: boolean;
  verified: boolean;
  image: string;
  selfie: string;
  deleted: boolean;
  deletedAt: Date;
  slug: string;
  referrer: string;
  location: {
    type: string;
    coordinates: number[];
  };
  longitude: number;
  latitude: number;
  deviceToken: string;
}

export interface IUserMethods {
  validatePassword: (candidatePassword: string) => Promise<boolean>;

  createAccessToken: () => string;

  createRefreshToken: () => string;
}

export interface IUserModel extends Model<IUser, {}, IUserMethods> {
  findByEmail(email: string): Promise<HydratedDocument<IUser, IUserMethods>>;

  findBySlug(slug: string): Promise<HydratedDocument<IUser, IUserMethods>>;

  findAndIncludePassword(
    condition: Partial<IUser>
  ): Promise<HydratedDocument<IUser, IUserMethods>>;
}
