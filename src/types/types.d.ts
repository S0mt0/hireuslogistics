import { Request } from "express";
import { ObjectId, Document } from "mongoose";
import { TemplateOptions } from "nodemailer-express-handlebars";

import { IUser } from "../services/user/database/interface";
import { IShipment } from "../services/shipment/database/interface";
import { IReport } from "../services/report/database/interface";

// request
interface CustomRequest extends Request {
  user: {
    userId: string;
    account_type: AccountTypes;
    roles: TUserRoles[];
  };
  files: { avatar?: Avatar; [key: string]: any };
}

interface Avatar {
  filename?: string;
  fieldName?: string;
  originalFilename?: string;
  path: string;
  headers?: {
    "content-disposition": string;
    "content-type": "image/jpeg" | "image/jpg" | "image/gif" | "image/png";
  };
  size?: number;
  name?: string;
  type: "image/jpeg" | "image/jpg" | "image/gif" | "image/png";
  bytes?: number;

  [key: string]: any;
}

type ErrorData = Record<string, any>;

// mail options
interface MailOptions {
  to: string;
  html: string;
  subject: string;
  from?: string;
  text?: string;
  fromName?: string;
  attachments?: any;
  template?: string;
  context?: MailContext;
}

type MailContext = {
  fullName?: string;
  username?: string;
  email?: string;
  company?: string;
  riderId?: string;
  pasword?: string;
  code?: string;
  expiresIn?: number | string;
  extLink?: string;
  otherLinks?: string;
  date?: string;
  baseUrl?: string;

  [key: string]: any;
};

interface MailOptionsV2 {
  to: string;
  subject: string;
  template: string;
  context: MailContext;
  from?: string;
  text?: string;
  attachments?: any;
}

type Business =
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

type Package =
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

interface Contact {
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
    address_text: string;
  };
}

type AllowedIds = "driving_license" | "national_id" | "passport";

type AccountTypes = "admin" | "personal" | "vendor" | "company" | "rider";

type TUserRoles =
  | "x-admin"
  | "admin"
  | "editor"
  | "manager"
  | "company"
  | "marketer"
  | "cro"
  | "user"
  | "rider";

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

interface IAddress {
  /** Country located */
  country: string;

  /** State located */
  state: string;

  /** Plain text name or label of address
   * @example "No. 12 Sheik'Handam Avenue, Gwagwalada, Abuja."
   */
  address_text: string;

  /** Location with coordinates */
  location: { type: string; coordinates: [number, number] };

  /** Latitude */
  latitude: number;

  /** Longitude */
  longitude: number;

  /** Unique Id of address */
  addressId: string;
}

interface Location {
  lat: number;
  lng: number;
}

type CustomGenericDocument<T> = Document<unknown, {}, T> &
  T & {
    _id: Types.ObjectId;
  };
