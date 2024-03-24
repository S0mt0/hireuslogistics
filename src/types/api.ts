import { CookieOptions } from "express";
import { Request } from "express";

export interface CustomRequest extends Request {
  form: { [key: string]: any };
  user: { userID: string };
  files: File;
}

interface Cookies {
  cookieName: string;
  cookieValue?: string;
  cookieOptions: CookieOptions;
}

export interface ServiceResponse {
  message?: string;
  data?: Record<string, any>;
  statusCode?: number;

  setCookies?: boolean;
  clearCookies?: boolean;
  cookies?: Cookies;
}

export type APIResponse = Pick<
  ServiceResponse,
  "message" | "data" | "statusCode"
>;

export type ErrorData = Record<string, any>;
