import { Document } from "mongoose";

export interface IUser extends Document {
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
