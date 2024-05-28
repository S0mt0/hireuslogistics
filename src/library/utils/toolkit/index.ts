import ShortUniqueId from "short-unique-id";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import axios from "axios";

import { accounts, envs, shipmentCosts } from "../../../config";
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

    if (ret?.account_type !== accounts.VENDOR) {
      if (ret?.products) delete ret.products;
      if (ret?.business_name) delete ret.business_name;
      if (ret?.business_category) delete ret.business_category;
      if (ret?.other_category) delete ret.other_category;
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

    if (err.message?.toLowerCase()?.includes("expired")) {
      message = "Hey champ! Your session expired, please login again.";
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
 * @param exp Code expiration time in `minutes` [15 minutes by default] expressed in milliseconds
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

  return {
    /** Random number */
    code: +code,
    /** Code expiration time expressed in `milliseconds` */
    expiresAt,
  };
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
    if (l > 2) {
      return `${name[0]}${new Array(l - 1).join("*")}${name[l - 1]}@${domain}`;
    } else {
      return `${name[0]}${new Array(l).join("*")}@${domain}`;
    }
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
    minutes[i as keyof typeof minutes] = i * 60 * 1000; // Convert minutes to milliseconds
  }
  return minutes;
};

/** Generates unique `uuid` with default length of 10 */
export const generateId = (length: number = 10) => {
  const { randomUUID } = new ShortUniqueId();

  return randomUUID(length);
};

/** Checks if a mongoose model is registered. This is especially useful before `populate` is used for a path on a model */
export const isModelRegistered = (model: string) =>
  mongoose.modelNames().includes(model);

/**
 * Converts time intervals (in milliseconds) into their equivalent in `days`, `hours`, and `minutes`. When `context` is `true`, it returns just a single string summary of the converted equivalent.
 * @param interval in ***milliseconds***
 * @param options
 * @example
 * const { days, hours, minutes} = getInterval(86400000)
 * console.log("Days: " days ) // Days: 1
 * console.log("Hours: " hours ) // Hours: 24
 * console.log("Minutes: " minutes ) // Minutes: 1440
 *
 * Whereas:
 * const info = getInterval(86400000, { context: true })
 * console.log("Info: " info ) // Info: 1 day(s)
 */
export const getInterval = (
  interval: string | number,
  options?: { context?: boolean }
) => {
  const ms = typeof interval === "string" ? parseInt(interval) : interval;
  if (isNaN(ms))
    throw new Error(
      `Received argument ${interval} cannot be converted to a number`
    );

  const days = Math.floor(ms / (1000 * 60 * 60 * 24));
  const hours = Math.floor((ms % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));

  if (options?.context) {
    if (days >= 1) return `${days} day(s)`;
    if (days < 1 && hours < 1) return `${minutes} minute(s)`;
    if (days < 1 && hours > 1) return `${hours} hour(s)`;
  }

  return { days, hours, minutes };
};

/** Calculates travel time and returns its actual value in `seconds` and text value as `string`
 * @param origin strings of origin coordinates
 * @param destination strings of destination coordinates
 */
export const getTravelTime = async (
  origin: string,
  destination: string,
  departureTime?: string,
  mode = "driving"
) => {
  // Construct the URL for the API request
  const url = departureTime
    ? `https://maps.googleapis.com/maps/api/directions/json?origin=${origin}&destination=${destination}&mode=${mode}&departure_time=${departureTime}&key=${envs.googleMapsApiKey}`
    : `https://maps.googleapis.com/maps/api/directions/json?origin=${origin}&destination=${destination}&mode=${mode}&key=${envs.googleMapsApiKey}`;

  try {
    // Make the request and get the response
    const response = await axios.get(url);

    if (response.status === 200) {
      const data = response.data;

      if (data.status === "OK") {
        // Extract travel time from the response
        const text = data.routes[0].legs[0].duration.text as string;
        const value = data.routes[0].legs[0].duration.value as number;

        return {
          text,
          value,
        };
      } else {
        sendError.badGatewayError(`Google API Error: ${data.status}`, { data });
      }
    } else {
      sendError.badGatewayError(`Google API Error: ${response.status}`, {
        data: response,
      });
    }
  } catch (error) {
    console.log("GOOGLE MAPS API ERROR: ", error);

    sendError.badGatewayError("Network Error. Try again later.");
  }
};

/** Returns shipment cost factor based on the travel time
 * @param travelTime in seconds
 */
export const getCostFactor = (travelTime: number) => {
  const timeInMinutes = travelTime / 60;

  if (timeInMinutes <= 1) {
    return shipmentCosts.COST_PER_MINUTE;
  } else if (timeInMinutes > 1 && timeInMinutes <= 5) {
    return shipmentCosts.COST_ABOVE_1_BUT_NOT_5_MINUTES;
  } else if (timeInMinutes > 5) {
    return shipmentCosts.COST_ABOVE_5_MINUTES;
  }
};
