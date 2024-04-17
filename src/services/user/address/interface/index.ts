import { Document, Model } from "mongoose";

export interface IAddress {
  country: string;
  state: string;
  label: string;
  location: { type: string; coordinates: [number, number] };
  latitude: number;
  longitude: number;
}

export interface IAddressModel extends Model<IAddress> {}

export interface AddressDoc extends Document<{}, {}, IAddress> {}
