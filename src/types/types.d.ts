import { Request } from "express";
import { ObjectId } from "mongoose";

import { IUser } from "../services/user/database/interface";
import { IShipment } from "../services/shipment/database/interface";
import { IEvent } from "../services/shipment/shipment-event/interface";
import { IAddress } from "../services/user/address/interface";
import { IReport } from "../services/report/database/interface";

// request
export interface CustomRequest extends Request {
  form: { [key: string]: any };
  user: { userID: ObjectId };
  files: File;
}

export type ErrorData = Record<string, any>;

// mail options
export interface MailOptions {
  to: string;
  html: string;
  subject: string;
  from?: string;
  text?: string;
  fromName?: string;
  attachments?: any;
}

// user
export interface EmailVerify {
  verification_code: string;
}

export type UserLogin = Pick<IUser, "email" | "password">;

export interface PasswordReset {
  new_password: string;
  confirm_password: string;
}

export type Business =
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
  | "nonprofit & community services"
  | "others";

export type Package =
  | "document"
  | "clothing"
  | "grocery"
  | "industrial materials"
  | "gadget"
  | "books"
  | "large items"
  | "food items"
  | "medical supply"
  | "artwork"
  | "personal items"
  | "beauty & cosmetics"
  | "others";

export interface SignUpPayload
  extends Omit<
    IUser,
    "verified" | "avatar" | "products" | "slug" | "addresses"
  > {
  business_name?: string;
  business_category?: string;
  other_category?: string;
  gender?: "male" | "female";
  referrer?: string;
}

//  shipment
export type NewShipmentPayload = Omit<
  IShipment,
  | "createdBy"
  | "success"
  | "events"
  | "rider"
  | "active"
  | "price"
  | "status"
  | "tracking_number"
>;

export type ShipmentEventPayload = Omit<IEvent, "belongsTo">;

export interface AddressPayload extends IAddress {
  label?: string;
}
