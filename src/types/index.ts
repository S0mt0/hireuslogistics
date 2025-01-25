import { Request } from "express";
import { Document, Types } from "mongoose";

import { IUser, IUserMethods } from "../services/users/database";
import { IRider, IRiderMethods } from "../services/rider/database";
import { ICompany, ICompanyMethods } from "../services/company/database";
<<<<<<< HEAD
import { IAgent, IAgentMethods } from "../services/agent/database";

=======
>>>>>>> origin/main

// request
export interface CustomRequest extends Request {
  user: {
    userId: string;
    account_type: AccountTypes;
    roles: TUserRoles[];
  };
  session: {
<<<<<<< HEAD
    admin: any;
    agent: Document<unknown, {}, IAgent> &
    Omit<
      IAgent & {
        _id: Types.ObjectId;
      },
      "fullName" | keyof IAgentMethods
    > &
    Virtuals &
    IAgentMethods;

    rider: Document<unknown, {}, IRider> & Omit<IRider & { _id: Types.ObjectId }, "fullName" | keyof IRiderMethods> &
=======
    rider: Document<unknown, {}, IRider> &
      Omit<
        IRider & {
          _id: Types.ObjectId;
        },
        "fullName" | keyof IRiderMethods
      > &
>>>>>>> origin/main
      Virtuals &
      IRiderMethods;

    company: Document<unknown, {}, ICompany> &
      Omit<
        ICompany & {
          _id: Types.ObjectId;
        },
        keyof ICompanyMethods
      > &
      ICompanyMethods;

    user: Document<unknown, {}, IUser> &
      Omit<
        IUser & {
          _id: Types.ObjectId;
        },
        "fullName" | keyof IUserMethods
      > &
      Virtuals &
      IUserMethods;
  };
  files: { avatar?: Avatar; [key: string]: any };
}

export interface Avatar {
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
  template?: string;
  context?: MailContext;
}

export type MailContext = {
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

export interface MailOptionsV2 {
  to: string;
  subject: string;
  template: string;
  context: MailContext;
  from?: string;
  text?: string;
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
     * @example "No. 12 Sheik'Handam Avenue, Gwagwalada, Abuja."*/
    address_text: string;
  };
}

export type AllowedIds = "driving_license" | "national_id" | "passport";

export type AccountTypes =
  | "admin"
  | "personal"
  | "vendor"
  | "company"
  | "rider"
  | "agent";

export type TUserRoles =
  | "x-admin"
  | "admin"
  | "editor"
  | "manager"
  | "company"
  | "marketer"
  | "cro"
  | "user"
  | "rider"
  | "agent";

export type Minutes =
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
  | 59;

export type Hours =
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

export type Days = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type TimeInMilliseconds<T extends string | number | symbol> = {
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

export interface AddressDoc extends Document<{}, {}, IAddress> {}

export interface Location {
  lat: number;
  lng: number;
}

export type CustomGenericDocument<T> = Document<unknown, {}, T> &
  T & {
    _id: Types.ObjectId;
  };

export interface Virtuals {
  /** ( *virtual* ) Full name retrieved by concatinating `first_name` and `last_name` */
  fullName: string;
}
