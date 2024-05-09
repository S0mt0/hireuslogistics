import ShortUniqueId from "short-unique-id";
import jwt from "jsonwebtoken";

import { envs } from "../../../config";
import {
  CustomRequest,
  Days,
  Hours,
  Minutes,
  TimeInMilliseconds,
} from "../../../types";
import { sendError } from "../../../library/errors";

/**
 * Transforms the return mongodb document by removing specified schema properties
 * @param schemaProps - array of schema properties
 * @returns Transform function of a mongodb schema
 */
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

/**
 * @param schemaProps - array of optional schema properties that should be removed when converting a mongo document to plain javascript object or when toJSON is called
 * @returns toObject/toJSON document options
 */
export const transformSchema = (schemaProps?: string[]) => {
  return {
    virtuals: true,
    versionKey: false,
    transform: removeSchemaProps(schemaProps),
  };
};

/**
 * Verifies a jwt token and returns the decoded data if verified, or an error message if token fails verification
 * @param token
 * @param secret
 * @returns decoded `data` OR `error message`
 */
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

    console.log("JWT ERROR: ", err);

    return {
      error: message,
    };
  }
};

/**
 * Used to generate random positive integers of length, 4 by default, otherwise the passed in length, and expiration time for the code which by default is 15 minutes, otherwise the passed in expiration time.
 * @param length
 * @param exp Code expiration time in `minutes` [15 minutes by default]
 * @returns random code [positive integers] and expiration time
 */

export function getRandomNumbers(length: number = 4, exp: number = 15) {
  const { randomUUID } = new ShortUniqueId({
    length,
    dictionary: ["1", "2", "3", "4", "5", "6", "7", "8", "9"],
  });

  const code = randomUUID();
  //set code expiration
  const expiresAt = Date.now() + exp * 60 * 1000; // by default, code expires 15 minutes after it's generated.

  return { code: +code, expiresAt };
}

/**
 * Function obscures an email address
 * @param email string
 * @example 's******@gmail.com'
 * @returns Obscured email
 */
export const obscureEmail = (email: string) => {
  if (email) {
    const [name, domain] = email.split("@");
    const l = name.length;
    return `${name[0]}${new Array(l - 1).join("*")}${name[l - 1]}@${domain}`;
  }
};

/**
 * Checks for an `Authorization` header in the provided `request` and verifies the token
 * @param req
 * @param errorMessage optional error message
 * @returns decoded `data` OR `error` message
 */
export const verifyAuthorization = (
  req: CustomRequest,
  errorMessage?: string
) => {
  const authorization = (req.headers?.authorization ||
    req.headers?.Authorization) as string;

  if (!authorization || !authorization.startsWith("Bearer ")) {
    sendError.unauthenticatedError(
      errorMessage || "Missing valid authorization headers"
    );
  }

  const authToken = authorization.split(" ")[1];
  return verifyJwtToken(authToken);
};

/**
 * Removes a property or properties contained in an array of properties from a provided object
 * @param obj
 * @param props
 */
export const removeObjectProps = (
  obj: Record<string, any>,
  props: string | string[]
) => {
  if (Array.isArray(props)) {
    props.forEach((prop) => delete obj[prop]);
  } else delete obj[props];

  return obj;
};

/**
 * Multiplies all the number arguments and returns their product
 * @param args Numbers
 * @returns Product of the passed in numbers
 */
export const multiply = (...args: number[]) => {
  if (args.length === 0) {
    return 0; // If no numbers are provided, return 0
  }

  return args.reduce(
    (accumulator, currentValue) => accumulator * currentValue,
    1
  );
};

/**
 * Adds up all the provided number and returns their `sum`
 * @param args Numbers
 * @returns Sum of the passed in numbers
 */
export const sum = (...args: number[]) => {
  if (args.length === 0) {
    return 0; // If no numbers are provided, return 0
  }

  return args.reduce(
    (accumulator, currentValue) => accumulator + currentValue,
    0
  );
};

/** Generates and returns an object whose keys in number represent ***time*** in `hour` and values expressed in `milliseconds`
 * @description Ranges from 1 to 24 ***hours***
 */
export const generateHours = (): TimeInMilliseconds<Hours> => {
  const hours: TimeInMilliseconds<Hours> = {} as TimeInMilliseconds<Hours>;
  for (let i = 1; i <= 24; i++) {
    hours[i as keyof typeof hours] = i * 60 * 60 * 1000; // Convert hours to milliseconds
  }
  return hours;
};

/** Generates and returns an object whose keys in number represent ***time*** in `day` and values expressed in `milliseconds`
 * @description Ranges from 1 to 7 ***days***
 */
export const generateDays = (): TimeInMilliseconds<Days> => {
  const days: TimeInMilliseconds<Days> = {} as TimeInMilliseconds<Days>;
  for (let i = 1; i <= 24; i++) {
    days[i as keyof typeof days] = i * 24 * 60 * 60 * 1000; // Convert days to milliseconds
  }
  return days;
};

/** Generates and returns an object whose keys in number represent ***time*** in `minute` and values expressed in `milliseconds`
 * @description Ranges from 1 to 60 ***minutes***
 */
export const generateMinutes = (): TimeInMilliseconds<Minutes> => {
  const minutes: TimeInMilliseconds<Minutes> =
    {} as TimeInMilliseconds<Minutes>;
  for (let i = 1; i <= 24; i++) {
    minutes[i as keyof typeof minutes] = i * 24 * 60 * 60 * 1000; // Convert minutes to milliseconds
  }
  return minutes;
};

/** Generates unique `uuid` with default length of 10 */
export const generateId = (length: number = 10) => {
  const { randomUUID } = new ShortUniqueId();

  return randomUUID(length);
};
