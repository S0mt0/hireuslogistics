import { Request } from "express";
import { ObjectId } from "mongoose";

import { IUser } from "../services/user/database/interface";
import { IShipment } from "../services/shipment/database/interface";
import { IEvent } from "services/shipment/shipment-event/interface";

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

export interface SignUpPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  stateOfResidence: string;
  phone: string;
  account_type: "personal" | "vendor";
  business_name?: string;
  business_category?: string;
  other_category?: string;
  gender?: "male" | "female";
}

//  shipment
export type NewShipmentPayload = Omit<
  IShipment,
  "createdBy" | "success" | "events"
>;

export type ShipmentEventPayload = Omit<IEvent, "belongsTo">;
