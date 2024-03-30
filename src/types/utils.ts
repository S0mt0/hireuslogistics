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
