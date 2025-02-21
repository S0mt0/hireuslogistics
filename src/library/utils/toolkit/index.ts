import ShortUniqueId from "short-unique-id";
import jwt from "jsonwebtoken";
import axios from "axios";
import mongoose, { isObjectIdOrHexString, Types } from "mongoose";

import { cloudinary, envs, shipmentCosts } from "../../../config";
import { sendError } from "../../../library/errors";

import {
  Avatar,
  CustomRequest,
  Days,
  CustomGenericDocument,
  Hours,
  Location,
  Minutes,
  TimeInMilliseconds,
} from "../../../types";

import { IShipment } from "../../../services/shipment/database";
import { IUser } from "../../../services/users/database";
import { IRider } from "../../../services/rider/database";
import { ICompany } from "../../../services/company/database";
import { IAgent } from "../../../services/agent/database";

import {
  PaymentInitializationPayload,
  PaymentInitializationResponse,
  PaymentVerificationResponse,
  VirtualAccountPayload,
} from "../../../types/utils";

/**
 * Transforms the return mongodb document by removing specified schema properties
 * @param schemaProps - array of schema properties
 * @returns Transform function of a mongodb schema
 */
export const removeSchemaProps = (schemaProps: string[]) => {
  return (doc: any, ret: Record<string, any>) => {
    if (schemaProps.length) {
      schemaProps.forEach((prop) => {
        if (prop.includes(".")) {
          const [parent, child] = prop.split(".");
          if (ret[parent]) delete ret[parent][child];
        }

        delete ret[prop];
      });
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
  options?: { message?: string },
  secret: string = envs.jwtSecret
) => {
  try {
    const data = jwt.verify(token, secret);
    if (data && typeof data !== "string") return { data };
  } catch (err) {
    let message = "Invalid Token.";

    if (err?.message?.toLowerCase()?.includes("expired")) {
      message =
        options.message ||
        "Hey champ! Your session expired, please login again.";
    }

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
export const verifyAuthorization = (req: CustomRequest, message?: string) => {
  const authorization = (req.headers?.authorization ||
    req.headers?.Authorization) as string;

  if (!authorization || !authorization.startsWith("Bearer ")) {
    sendError.unauthenticatedError("Missing valid authorization headers");
  }

  const authToken = authorization.split(" ")[1];
  return verifyJwtToken(authToken, { message });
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
  const hours = {} as TimeInMilliseconds<Hours>;
  for (let i = 1; i <= 24; i++) {
    hours[i as keyof typeof hours] = i * 60 * 60 * 1000; // Convert hours to milliseconds
  }
  return hours;
};

/** Generates and returns an object whose keys in number represent ***time*** in `day` and values expressed in `milliseconds`
 * @description Ranges from 1 to 7 ***days***
 */
export const generateDays = (): TimeInMilliseconds<Days> => {
  const days = {} as TimeInMilliseconds<Days>;
  for (let i = 1; i <= 7; i++) {
    days[i as keyof typeof days] = i * 24 * 60 * 60 * 1000; // Convert days to milliseconds
  }
  return days;
};

/** Generates and returns an object whose keys in number represent ***time*** in `minute` and values expressed in `milliseconds`
 * @description Ranges from 1 to 59 ***minutes***
 */
export const generateMinutes = (): TimeInMilliseconds<Minutes> => {
  const minutes = {} as TimeInMilliseconds<Minutes>;
  for (let i = 1; i <= 59; i++) {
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

/** Checks the validity of mongoose Id passed in from request params or body */
export function validateObjectId(objectId: string) {
  if (!isObjectIdOrHexString(objectId))
    sendError.BadRequestError("Invalid ID!");
}

/** Calculates travel time and returns its actual value in `seconds` as `number`  and text value as `string`
 * @param origin strings of origin coordinates
 * @param destination strings of destination coordinates
 */
export const getTravelTime = async (
  origin: string,
  destination: string,
  departureTime: string = "now",
  mode: string = "driving"
) => {
  const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${origin}&destination=${destination}&mode=${mode}&departure_time=${departureTime}&key=${envs.googleMapsApiKey}`;

  try {
    const response = await axios.get(url);

    if (response.status === 200) {
      const data = response.data;

      if (data.status === "OK") {
        // Extract travel time from response
        const time_text = data.routes[0].legs[0].duration.text as string;
        const time_value = data.routes[0].legs[0].duration.value as number;
        const time_valueInMinutes = time_value / 60;

        // Extract travel distance from response
        const distance_text = data.routes[0].legs[0].distance.text as string;
        const distanceInMeters = data.routes[0].legs[0].distance
          .value as number;
        const distanceInKilometers = time_value / 1000;

        const time = {
          text: time_text,
          valueInSeconds: time_value,
          valueInMinutes: time_valueInMinutes,
        };

        const distance = {
          text: distance_text,
          distanceInMeters,
          distanceInKilometers,
        };

        return {
          time,
          distance,
        };
      } else {
        sendError.BadRequestError(data?.error_message, data);
      }
    }
  } catch (error) {
    const status = error?.data?.status;

    if (status === "ZERO_RESULTS")
      sendError.BadRequestError(
        "Unsupported geo-coordinates. Please enter a valid location."
      );

    if (status === "REQUEST_DENIED")
      sendError.unauthorizationError(error?.message);

    sendError.serverError(error?.message);
  }
};

/** Returns shipment cost factor based on the travel time
 * @param travelTime in minutes
 * @param discount optional discount in percentage
 */
export const getCostFactor = (
  travelTimeMin: number,
  distanceKm: number,
  discount?: number
) => {
  let cost;

  cost =
    shipmentCosts.BASE_FEE +
    distanceKm * shipmentCosts.PER_KM_RATE +
    travelTimeMin * shipmentCosts.PER_MINUTE_RATE;

  // if (travelTime <= 5) {
  //   cost = shipmentCosts.COST_PER_MINUTE;
  // } else if (travelTime > 5 && travelTime <= 10) {
  //   cost = shipmentCosts.COST_ABOVE_1_BUT_NOT_5_MINUTES;
  // } else if (travelTime > 10 && travelTime <= 15 ) {
  //   cost = shipmentCosts.COST_ABOVE_5_MINUTES;
  // }

  if (discount) {
    cost = cost * (1 - discount / 100);
  }

  return Math.ceil(cost);
};

/**
 * Calculates commission on a given amount based on the provided percentage
 * @param amount
 * @param percentage Defaults to 20%
 * @returns Calculated Commision
 */
export function getCommission(amount: number, percentage: number = 20) {
  const commission = (amount * percentage) / 100;
  return parseFloat(commission.toFixed(2));
}

export const uploadImageToCloudinary = async (
  file: Avatar,
  u_preset: string = "hireus-logistics"
) => {
  const public_id = `IMG_${Date.now()}`;

  try {
    const uploadResponse = await cloudinary.uploader.upload(file.path, {
      upload_preset: u_preset,
      resource_type: "image",
      public_id,
    });

    const avatar_url = uploadResponse.secure_url;

    return avatar_url;
  } catch (error) {
    console.log("Error uploading image to cloudinary :>> ", error);

    sendError.badGatewayError(
      "Failed to upload image. Please try again later."
    );
  }
};

export const deleteImageFromCloudinary = async (
  imgUrl: string,
  u_preset: string = "hireus-logistics"
) => {
  const parts = imgUrl?.split("/");
  let fileName = "";

  if (parts) fileName = parts[parts?.length - 1].split(".")[0];

  const old_public_id = `${u_preset}/${fileName}`;

  try {
    await cloudinary.uploader.destroy(old_public_id, {
      invalidate: true,
      resource_type: "image",
    });
  } catch (error) {
    console.log("Error deleting image from cloudinary :>> ", error);
  }
};

/**
 * Selectively updates properties that are allowed to be updated by the end user i.e shipment owner E.g `dropoff_location` ,`dropoff_location`, `sender`, `receiver`, properties, etc.
 * @param shipment
 * @param data
 * @returns updated shipment document
 */
export const selectivelyUpdateShipment = async (
  shipment: CustomGenericDocument<IShipment>,
  data: Partial<IShipment>
) => {
  if (data.description) {
    shipment.description = data.description;
  }

  if (data.package_category) {
    shipment.package_category = data.package_category;
  }

  if (data.dropoff_location) {
    if (data.dropoff_location.address_text) {
      shipment.dropoff_location.address_text =
        data.dropoff_location.address_text;
    }

    if (data.dropoff_location.country) {
      shipment.dropoff_location.country = data.dropoff_location.country;
    }

    if (data.dropoff_location.latitude) {
      shipment.dropoff_location.latitude = data.dropoff_location.latitude;
    }

    if (data.dropoff_location.longitude) {
      shipment.dropoff_location.longitude = data.dropoff_location.longitude;
    }
  }

  if (data.pickup_location) {
    if (data.pickup_location.address_text) {
      shipment.pickup_location.address_text = data.pickup_location.address_text;
    }

    if (data.pickup_location.country) {
      shipment.pickup_location.country = data.pickup_location.country;
    }

    if (data.pickup_location.latitude) {
      shipment.pickup_location.latitude = data.pickup_location.latitude;
    }

    if (data.pickup_location.longitude) {
      shipment.pickup_location.longitude = data.pickup_location.longitude;
    }
  }

  if (data.payment) {
    if (data.payment.method) {
      shipment.payment.method = data.payment.method;
    }

    if (data.payment.payer) {
      shipment.payment.payer = data.payment.payer;
    }
  }

  if (data.sender) {
    if (data.sender.email) {
      shipment.sender.email = data.sender.email;
    }

    if (data.sender.name) {
      shipment.sender.name = data.sender.name;
    }

    if (data.sender.phone) {
      shipment.sender.phone = data.sender.phone;
    }
  }

  if (data.receiver) {
    if (data.receiver.email) {
      shipment.receiver.email = data.receiver.email;
    }

    if (data.receiver.name) {
      shipment.receiver.name = data.receiver.name;
    }

    if (data.receiver.phone) {
      shipment.receiver.phone = data.receiver.phone;
    }
  }

  // recalculate and update commission and shipment cost again, just in case either pickup or dropoff locations changed with the update
  const originLat = shipment.pickup_location.latitude;
  const originLong = shipment.pickup_location.longitude;

  const destinationLat = shipment.dropoff_location.latitude;
  const destinationLong = shipment.dropoff_location.longitude;

  const origin = `${originLat},${originLong}`;
  const destination = `${destinationLat},${destinationLong}`;

  if (origin == destination)
    sendError.BadRequestError(
      "That shipment covers zero distance. Adjust your location, and try again!"
    );

  const {
    time: { valueInMinutes },
    distance: { distanceInKilometers },
  } = await getTravelTime(origin, destination);

  const shipment_cost = getCostFactor(valueInMinutes, distanceInKilometers);

  shipment.shipment_cost = shipment_cost;
  shipment.commission = getCommission(shipment_cost);

  // update shipment
  await shipment.save({ validateBeforeSave: true });

  return shipment;
};

/**
 * Selectively updates properties that are allowed to be updated by the end user E.g `first_name` ,`last_name`, properties, etc.
 * @param user
 * @param data
 * @returns updated user document
 */
export const selectivelyUpdateUserProfile = async (
  user: CustomGenericDocument<IUser>,
  data: Partial<IUser>
) => {
  if (data.avatarUrl) {
    user.avatarUrl = data.avatarUrl;
  }

  if (data.bio) {
    user.bio = data.bio;
  }

  if (data.business_category) {
    user.business_category = data.business_category;
  }

  if (data.business_name) {
    user.business_name = data.business_name;
  }

  if (data.email) {
    user.email = data.email;
  }

  if (data.first_name) {
    user.first_name = data.first_name;
  }

  if (data.last_name) {
    user.last_name = data.last_name;
  }

  if (data.gender) {
    user.gender = data.gender;
  }

  if (data.state_of_residence) {
    user.state_of_residence = data.state_of_residence;
  }

  if (data.other_category) {
    user.other_category = data.other_category;
  }

  if (data.phone && data.phone.length) {
    const oldPhoneNumbers = user.phone;
    const newPhoneNumbers = new Set([...oldPhoneNumbers, ...data.phone]);

    user.phone = [...newPhoneNumbers];
  }

  if (data.referrer) {
    user.referrer = data.referrer;
  }

  // update user profile
  await user.save({ validateBeforeSave: true });

  return user;
};

/**
 * Selectively updates properties that are allowed to be updated by the end user E.g `first_name` ,`last_name`, properties, etc.
 * @param rider
 * @param data
 * @returns updated rider document
 */
export const selectivelyUpdateRiderProfile = async (
  rider: CustomGenericDocument<IRider>,
  data: Partial<IRider>
) => {
  if (data.avatarUrl) {
    rider.avatarUrl = data.avatarUrl;
  }

  if (data.bio) {
    rider.bio = data.bio;
  }

  if (data.bike_brand) {
    rider.bike_brand = data.bike_brand;
  }

  if (data.plate_number) {
    rider.plate_number = data.plate_number;
  }

  if (data.email) {
    rider.email = data.email;
  }

  if (data.first_name) {
    rider.first_name = data.first_name;
  }

  if (data.last_name) {
    rider.last_name = data.last_name;
  }

  if (data.gender) {
    rider.gender = data.gender;
  }

  if (data.phone) {
    rider.phone = data.phone;
  }

  if (data.presence) {
    rider.presence = data.presence;
  }

  if (data.guarantor) {
    if (data.guarantor.address_text)
      rider.guarantor.address_text = data.guarantor.address_text;

    if (data.guarantor.name) rider.guarantor.name = data.guarantor.name;

    if (data.guarantor.phone) rider.guarantor.phone = data.guarantor.phone;
  }

  // update rider profile
  await rider.save({ validateBeforeSave: true });

  return rider;
};

/**
 * Selectively updates properties that are allowed to be updated by the end user E.g `first_name` ,`last_name`, properties, etc.
 * @param rider
 * @param data
 * @returns updated rider document
 */
export const selectivelyUpdateAgentProfile = async (
  agent: CustomGenericDocument<IAgent>,
  data: Partial<IAgent>
) => {
  if (data.avatarUrl) {
    agent.avatarUrl = data.avatarUrl;
  }

  if (data.bio) {
    agent.bio = data.bio;
  }

  if (data.email) {
    agent.email = data.email;
  }

  if (data.first_name) {
    agent.first_name = data.first_name;
  }

  if (data.last_name) {
    agent.last_name = data.last_name;
  }

  if (data.gender) {
    agent.gender = data.gender;
  }

  if (data.phone) {
    agent.phone = data.phone;
  }

  // update agent profile
  await agent.save({ validateBeforeSave: true });

  return agent;
};

/**
 * Selectively updates properties that are allowed to be updated by the end user E.g `first_name` ,`last_name`, properties, etc.
 * @param rider
 * @param data
 * @returns updated rider document
 */
export const selectivelyUpdateCompanyProfile = async (
  company: CustomGenericDocument<ICompany>,
  data: Partial<ICompany>
) => {
  if (data.logoUrl) {
    company.logoUrl = data.logoUrl;
  }

  if (data.about) {
    company.about = data.about;
  }

  if (data.company_name) {
    company.company_name = data.company_name;
  }

  if (data.contact) {
    if (data.contact.email) {
      if (data.contact.email) {
        company.contact.email = data.contact.email;
      }
    }

    if (data.contact.phone && data.contact.phone.length) {
      const oldPhoneNumbers = company.contact.phone;
      const newPhoneNumbers = new Set([
        ...oldPhoneNumbers,
        ...data.contact.phone,
      ]);

      company.contact.phone = [...newPhoneNumbers];
    }
    if (data.contact.address) {
      if (data.contact.address) {
        if (data.contact.address.address_text) {
          company.contact.address.address_text =
            data.contact.address.address_text;
        }

        if (data.contact.address.country) {
          company.contact.address.country = data.contact.address.country;
        }

        if (data.contact.address.city) {
          company.contact.address.city = data.contact.address.city;
        }

        if (data.contact.address.postal_code) {
          company.contact.address.postal_code =
            data.contact.address.postal_code;
        }

        if (data.contact.address.state) {
          company.contact.address.state = data.contact.address.state;
        }
      }
    }
  }

  // update company profile
  await company.save({ validateBeforeSave: true });

  return company;
};

export function calculateEstimatedDeliveryTime(
  acceptedAt: Date,
  totalDurationSeconds: number
): Date {
  const acceptedAtTime = acceptedAt.getTime(); // Get time in milliseconds

  const estimatedDeliveryTime = new Date(
    acceptedAtTime + totalDurationSeconds * 1000
  ); // Convert duration to milliseconds and add

  return estimatedDeliveryTime;
}

export const getMultiPointsTravelTimes = async ({
  riderLocation,
  pickupLocation,
  dropoffLocation,
}: {
  riderLocation: Location;
  pickupLocation: Location;
  dropoffLocation: Location;
}) => {
  const origins = `${riderLocation.lat},${riderLocation.lng}|${pickupLocation.lat},${pickupLocation.lng}`;
  const destinations = `${pickupLocation.lat},${pickupLocation.lng}|${dropoffLocation.lat},${dropoffLocation.lng}`;

  const url = `https://maps.googleapis.com/maps/api/distancematrix/json?units=metric&origins=${origins}&destinations=${destinations}&key=${envs.googleMapsApiKey}`;

  try {
    const response = await axios.get(url);
    const data = response.data;

    if (data.status !== "OK")
      sendError.BadRequestError(data?.error_message, data);

    // Extract and calculate travel times
    const riderToPickupDuration = data.rows[0].elements[0].duration.value; // in seconds
    const pickupToDropoffDuration = data.rows[1].elements[1].duration.value; // in seconds

    const totalDuration = riderToPickupDuration + pickupToDropoffDuration;

    return {
      riderToPickup: {
        text: data?.rows[0]?.elements[0]?.duration?.text?.replace(
          "min",
          "minutes"
        ) as string,
        /** Value is in `seconds` */
        value: riderToPickupDuration as number,
      },
      pickupToDropoff: {
        text: data?.rows[1]?.elements[1]?.duration?.text?.replace(
          "min",
          "minutes"
        ) as string,
        /** Value is in `seconds` */
        value: pickupToDropoffDuration as number,
      },
      totalDuration: {
        text: `${Math.ceil(totalDuration / 60)} minutes` as string,
        /** Value is in `seconds` */
        value: Math.ceil(totalDuration) as number,
      },
    };
  } catch (error) {
    const status = error?.data?.status;

    if (status === "ZERO_RESULTS")
      sendError.BadRequestError(
        "Unsupported geo-coordinates. Please enter a valid location."
      );

    if (status === "REQUEST_DENIED")
      sendError.unauthorizationError(error?.message);

    sendError.serverError(error?.message);
  }
};

/** Converts a `string` or `number` or `ObjectId` or `ObjectIdLike` into an **ObjectId Type** */
export const makeObjectId = (inputId: string) => new Types.ObjectId(inputId);

export const initiateFlwPayment = async (
  payload: PaymentInitializationPayload
) => {
  try {
    const { data } = await axios.post<PaymentInitializationResponse>(
      "https://api.flutterwave.com/v3/payments",
      payload,
      {
        headers: {
          Authorization: `Bearer ${envs.flwSecKey}`,
          "Content-Type": "application/json",
        },
      }
    );

    return data.data.link;
  } catch (error) {
    console.log("error", error);
    sendError.badGatewayError("An error occurred");
  }
};

export const initiateFlwBankTransfer = async (
  payload: VirtualAccountPayload
) => {
  try {
    const { data } = await axios.post<PaymentInitializationResponse>(
      "https://api.flutterwave.com/v3/charges?type=bank_transfer",
      payload,
      {
        headers: {
          Authorization: `Bearer ${envs.flwSecKey}`,
          "Content-Type": "application/json",
        },
      }
    );
    return data;
  } catch (error) {
    console.log("error", error);
    sendError.badGatewayError("An error occurred");
  }
};

export const verifyFlwPayment = async (id: string) => {
  try {
    const { data } = await axios.get<PaymentVerificationResponse>(
      `https://api.flutterwave.com/v3/transactions/${id}/verify`,
      {
        headers: {
          Authorization: `Bearer ${envs.flwSecKey}`,
          "Content-Type": "application/json",
        },
      }
    );

    return data;
  } catch (error) {
    sendError.badGatewayError("An error occurred");
  }
};

// // Example usage
// (async () => {
//   try {
//     const travelTimes = await getMultiPointsTravelTimes({
//       riderLocation: { lat: 40.73061, lng: -73.935242 }, // Example coordinates
//       pickupLocation: { lat: 40.749825, lng: -73.987963 },
//       dropoffLocation: { lat: 40.712776, lng: -74.005974 },
//     });

//     console.log(
//       "arrival time: ",
//       calculateEstimatedDeliveryTime(
//         new Date(Date.now()),
//         travelTimes.totalDuration.value
//       ).toTimeString()
//     );
//   } catch (error) {
//     console.error("Error:", error);
//   }
// })();

/**
 * @param lng
 * @param lat
 * @param type
 * @returns  *{ type, coordinates: [ lng, lat ] }*
 */
export const makeLocCoords = (lng: number, lat: number, type = "Point") => {
  return { type, coordinates: [lng, lat] };
};

export function reject() {
  sendError.unauthorizationError(
    "Sorry, we could not find that user in our records."
  );
}
