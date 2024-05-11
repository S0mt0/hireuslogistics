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
    account_type: AccountTypes;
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

type Minutes =
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12
  | 13
  | 14
  | 15
  | 16
  | 17
  | 18
  | 19
  | 20
  | 21
  | 22
  | 23
  | 24
  | 25
  | 26
  | 27
  | 28
  | 29
  | 30
  | 31
  | 32
  | 33
  | 34
  | 35
  | 36
  | 37
  | 38
  | 39
  | 40
  | 41
  | 42
  | 43
  | 44
  | 45
  | 46
  | 47
  | 48
  | 49
  | 50
  | 51
  | 52
  | 53
  | 54
  | 55
  | 56
  | 57
  | 58
  | 59
  | 60;

type Hours =
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12
  | 13
  | 14
  | 15
  | 16
  | 17
  | 18
  | 19
  | 20
  | 21
  | 22
  | 23
  | 24;

type Days = 1 | 2 | 3 | 4 | 5 | 6 | 7;

type TimeInMilliseconds<T extends string | number | symbol> = {
  [key in T]: number;
};

export interface IAddress {
  /** Country located */
  country: string;

  /** State located */
  state: string;

  /** Plain text name or label of address
   * @example "No. 12 Sheik'Handam Avenue, Gwagwalada, Abuja."
   */
  name: string;

  /** Location with coordinates */
  location: { type: string; coordinates: [number, number] };

  /** Latitude */
  latitude: number;

  /** Longitude */
  longitude: number;

  /** Unique Id of address */
  id: string;
}
