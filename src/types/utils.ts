import { IUser } from "../services/user/database/interface";

export interface MailOptions {
  to: string;
  html: string;
  subject: string;
  from?: string;
  text?: string;
  fromName?: string;
  attachments?: any;
}

export interface EmailVerify {
  verification_code: string;
}

export type UserLogin = Pick<IUser, "email" | "password">;

export interface PasswordReset {
  new_password: string;
  confirm_password: string;
}

export interface SignUpData {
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
