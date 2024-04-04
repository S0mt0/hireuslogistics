import jwt from "jsonwebtoken";

import { envs } from "../../../config";
import { CustomRequest } from "../../../types";
import { sendError } from "../../../library/errors";

export const removeSchemaProps = (schemaProps: string[]) => {
  return (doc: any, ret: Record<string, any>) => {
    if (schemaProps) {
      schemaProps.forEach((prop) => delete ret[prop]);
    }

    delete ret.id;
    delete ret.__v;

    return ret;
  };
};

export const transformSchema = (schemaProps?: string[]) => {
  return {
    virtuals: true,
    versionKey: false,
    transform: removeSchemaProps(schemaProps),
  };
};

export const verifyJwtToken = (
  token: string,
  secret: string = envs.jwtSecret
) => {
  try {
    const decoded = jwt.verify(token, secret);
    return {
      data: decoded,
    };
  } catch (err) {
    let message = "Invalid Token.";

    if (err.message.includes("expired")) {
      message = "Token Expired.";
    }

    return {
      error: message,
    };
  }
};

/**
 * Used to generate random positive integers of length, 4 by default, otherwise the passed in length, and expiration time for the code which by default is 15 minutes, otherwise the passed in expiration time.
 * @param length
 * @param exp
 * @returns random code [positive integers] and expiration time
 */

export function getRandomNumbers(length: number = 4, exp: number = 15) {
  //set code expiration
  const expiresAt = Date.now() + exp * 60 * 1000; // by default, code expires 15 minutes after it's generated.

  // const characters = "0123456789";
  const characters = "123456789";
  let code = "";
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * characters.length);
    code += characters[randomIndex];
  }

  // if (code.startsWith("0") || code.endsWith("0")) getRandomNumbers();

  return { code: +code, expiresAt };
}

/**
 * Function obscures an email address
 * @param email string
 * @returns Obscured email
 */
export const obscureEmail = (email: any) => {
  if (email) {
    const [name, domain] = email.split("@");
    return `${name[0]}${new Array(name.length - 1).join("*")}@${domain}`;
  }
};

export const verifyAuthorization = (
  req: CustomRequest,
  errorMessage?: string
) => {
  const authorization = (req.headers?.authorization ||
    req.headers?.Authorization) as string;

  if (!authorization || !authorization.startsWith("Bearer ")) {
    sendError.unauthorizationError(
      errorMessage ||
        "Request Header requires a valid 'Bearer' authorization token."
    );
  }

  const authToken = authorization.split(" ")[1];
  return verifyJwtToken(authToken);
};
