import jwt from "jsonwebtoken";

import { envs } from "../../../config";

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
  secret: string = envs.jwtAccessTokenSecret
) => {
  try {
    const decoded = jwt.verify(token, secret);
    return {
      data: decoded,
    };
  } catch (err) {
    let message = "Invalid Token. Please Login!";

    if (err.message.includes("expired")) {
      message = "Token Expired. Please Login!";
    }

    return {
      error: message,
    };
  }
};
