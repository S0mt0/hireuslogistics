import { Request } from "express";
import { ObjectId } from "mongoose";

import { IUser } from "../services/user/database/interface";
import { IShipment } from "../services/shipment/database/interface";
import { IEvent } from "../services/shipment/shipment-event/interface";
import { IAddress } from "../services/user/address/interface";
import { IReport } from "../services/report/database/interface";

// request
export interface CustomRequest extends Request {
  user: {
    userId: string;
    accountType: AccountTypes;
    roles?: TUserRoles[];
  };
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

export interface AddressPayload extends IAddress {
  label?: string;
}

export interface Contact {
  /** Contact email */
  email: string;

  /** Array of contact phone numbers */
  phone: string[];

  /** Contact address */
  address: {
    /** Country located */
    country: string;

    /** State located */
    state: string;

    /** City located */
    city: string;

    /** Postal code*/
    postal_code: string;

    /** Plain text name or label of address
     * @example "No. 12 Sheik'Handam Avenue, Gwagwalada, Abuja."
     */
    name: string;
  };
}

export type AllowedIds = "driver_license" | "nin" | "voter_card";

export type AccountTypes =
  | "admin"
  | "personal"
  | "vendor"
  | "company"
  | "rider";

export type TUserRoles =
  | "super admin"
  | "admin"
  | "editor"
  | "manager"
  | "marketer"
  | "cro"
  | "user";
