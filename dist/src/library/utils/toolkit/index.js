"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.reject = exports.makeLocCoords = exports.verifyFlwPayment = exports.initiateFlwPayment = exports.makeObjectId = exports.getMultiPointsTravelTimes = exports.calculateEstimatedDeliveryTime = exports.selectivelyUpdateCompanyProfile = exports.selectivelyUpdateAgentProfile = exports.selectivelyUpdateRiderProfile = exports.selectivelyUpdateUserProfile = exports.selectivelyUpdateShipment = exports.deleteImageFromCloudinary = exports.uploadImageToCloudinary = exports.getCommission = exports.getCostFactor = exports.getTravelTime = exports.validateObjectId = exports.isModelRegistered = exports.generateId = exports.generateMinutes = exports.generateDays = exports.generateHours = exports.sum = exports.multiply = exports.removeObjectProps = exports.verifyAuthorization = exports.obscureEmail = exports.getRandomNumbers = exports.verifyJwtToken = exports.transformSchema = exports.removeSchemaProps = void 0;
const short_unique_id_1 = __importDefault(require("short-unique-id"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const axios_1 = __importDefault(require("axios"));
const mongoose_1 = __importStar(require("mongoose"));
const config_1 = require("../../../config");
const errors_1 = require("../../../library/errors");
/**
 * Transforms the return mongodb document by removing specified schema properties
 * @param schemaProps - array of schema properties
 * @returns Transform function of a mongodb schema
 */
const removeSchemaProps = (schemaProps) => {
    return (doc, ret) => {
        if (schemaProps.length) {
            schemaProps.forEach((prop) => {
                if (prop.includes(".")) {
                    const [parent, child] = prop.split(".");
                    if (ret[parent])
                        delete ret[parent][child];
                }
                delete ret[prop];
            });
        }
        delete ret.id;
        delete ret.__v;
        return ret;
    };
};
exports.removeSchemaProps = removeSchemaProps;
/**
 * @param schemaProps - array of optional schema properties that should be removed when converting a mongo document to plain javascript object or when toJSON is called
 * @returns toObject/toJSON document options
 */
const transformSchema = (schemaProps) => {
    return {
        virtuals: true,
        versionKey: false,
        transform: (0, exports.removeSchemaProps)(schemaProps),
    };
};
exports.transformSchema = transformSchema;
/**
 * Verifies a jwt token and returns the decoded data if verified, or an error message if token fails verification
 * @param token
 * @param secret
 * @returns decoded `data` OR `error message`
 */
const verifyJwtToken = (token, options, secret = config_1.envs.jwtSecret) => {
    var _a, _b;
    try {
        const data = jsonwebtoken_1.default.verify(token, secret);
        if (data && typeof data !== "string")
            return { data };
    }
    catch (err) {
        let message = "Invalid Token.";
        if ((_b = (_a = err === null || err === void 0 ? void 0 : err.message) === null || _a === void 0 ? void 0 : _a.toLowerCase()) === null || _b === void 0 ? void 0 : _b.includes("expired")) {
            message =
                options.message ||
                    "Hey champ! Your session expired, please login again.";
        }
        return {
            error: message,
        };
    }
};
exports.verifyJwtToken = verifyJwtToken;
/**
 * Used to generate random positive integers of length, 4 by default, otherwise the passed in length, and expiration time for the code which by default is 15 minutes, otherwise the passed in expiration time.
 * @param length
 * @param exp Code expiration time in `minutes` [15 minutes by default] expressed in milliseconds
 * @returns random code [positive integers] and expiration time
 */
function getRandomNumbers(length = 4, exp = 15) {
    const { randomUUID } = new short_unique_id_1.default({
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
exports.getRandomNumbers = getRandomNumbers;
/**
 * Function obscures an email address
 * @param email string
 * @example 's******@gmail.com'
 * @returns Obscured email
 */
const obscureEmail = (email) => {
    if (email) {
        const [name, domain] = email.split("@");
        const l = name.length;
        if (l > 2) {
            return `${name[0]}${new Array(l - 1).join("*")}${name[l - 1]}@${domain}`;
        }
        else {
            return `${name[0]}${new Array(l).join("*")}@${domain}`;
        }
    }
};
exports.obscureEmail = obscureEmail;
/**
 * Checks for an `Authorization` header in the provided `request` and verifies the token
 * @param req
 * @param errorMessage optional error message
 * @returns decoded `data` OR `error` message
 */
const verifyAuthorization = (req, message) => {
    var _a, _b;
    const authorization = (((_a = req.headers) === null || _a === void 0 ? void 0 : _a.authorization) ||
        ((_b = req.headers) === null || _b === void 0 ? void 0 : _b.Authorization));
    if (!authorization || !authorization.startsWith("Bearer ")) {
        errors_1.sendError.unauthenticatedError("Missing valid authorization headers");
    }
    const authToken = authorization.split(" ")[1];
    return (0, exports.verifyJwtToken)(authToken, { message });
};
exports.verifyAuthorization = verifyAuthorization;
/**
 * Removes a property or properties contained in an array of properties from a provided object
 * @param obj
 * @param props
 */
const removeObjectProps = (obj, props) => {
    if (Array.isArray(props)) {
        props.forEach((prop) => delete obj[prop]);
    }
    else
        delete obj[props];
    return obj;
};
exports.removeObjectProps = removeObjectProps;
/**
 * Multiplies all the number arguments and returns their product
 * @param args Numbers
 * @returns Product of the passed in numbers
 */
const multiply = (...args) => {
    if (args.length === 0) {
        return 0; // If no numbers are provided, return 0
    }
    return args.reduce((accumulator, currentValue) => accumulator * currentValue, 1);
};
exports.multiply = multiply;
/**
 * Adds up all the provided number and returns their `sum`
 * @param args Numbers
 * @returns Sum of the passed in numbers
 */
const sum = (...args) => {
    if (args.length === 0) {
        return 0; // If no numbers are provided, return 0
    }
    return args.reduce((accumulator, currentValue) => accumulator + currentValue, 0);
};
exports.sum = sum;
/** Generates and returns an object whose keys in number represent ***time*** in `hour` and values expressed in `milliseconds`
 * @description Ranges from 1 to 24 ***hours***
 */
const generateHours = () => {
    const hours = {};
    for (let i = 1; i <= 24; i++) {
        hours[i] = i * 60 * 60 * 1000; // Convert hours to milliseconds
    }
    return hours;
};
exports.generateHours = generateHours;
/** Generates and returns an object whose keys in number represent ***time*** in `day` and values expressed in `milliseconds`
 * @description Ranges from 1 to 7 ***days***
 */
const generateDays = () => {
    const days = {};
    for (let i = 1; i <= 7; i++) {
        days[i] = i * 24 * 60 * 60 * 1000; // Convert days to milliseconds
    }
    return days;
};
exports.generateDays = generateDays;
/** Generates and returns an object whose keys in number represent ***time*** in `minute` and values expressed in `milliseconds`
 * @description Ranges from 1 to 59 ***minutes***
 */
const generateMinutes = () => {
    const minutes = {};
    for (let i = 1; i <= 59; i++) {
        minutes[i] = i * 60 * 1000; // Convert minutes to milliseconds
    }
    return minutes;
};
exports.generateMinutes = generateMinutes;
/** Generates unique `uuid` with default length of 10 */
const generateId = (length = 10) => {
    const { randomUUID } = new short_unique_id_1.default();
    return randomUUID(length);
};
exports.generateId = generateId;
/** Checks if a mongoose model is registered. This is especially useful before `populate` is used for a path on a model */
const isModelRegistered = (model) => mongoose_1.default.modelNames().includes(model);
exports.isModelRegistered = isModelRegistered;
/** Checks the validity of mongoose Id passed in from request params or body */
function validateObjectId(objectId) {
    if (!(0, mongoose_1.isObjectIdOrHexString)(objectId))
        errors_1.sendError.BadRequestError("Invalid ID!");
}
exports.validateObjectId = validateObjectId;
/** Calculates travel time and returns its actual value in `seconds` as `number`  and text value as `string`
 * @param origin strings of origin coordinates
 * @param destination strings of destination coordinates
 */
const getTravelTime = (origin, destination, departureTime = "now", mode = "driving") => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${origin}&destination=${destination}&mode=${mode}&departure_time=${departureTime}&key=${config_1.envs.googleMapsApiKey}`;
    try {
        const response = yield axios_1.default.get(url);
        if (response.status === 200) {
            const data = response.data;
            if (data.status === "OK") {
                // Extract travel time from response
                const time_text = data.routes[0].legs[0].duration.text;
                const time_value = data.routes[0].legs[0].duration.value;
                const time_valueInMinutes = time_value / 60;
                // Extract travel distance from response
                const distance_text = data.routes[0].legs[0].distance.text;
                const distanceInMeters = data.routes[0].legs[0].distance
                    .value;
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
            }
            else {
                errors_1.sendError.BadRequestError(data === null || data === void 0 ? void 0 : data.error_message, data);
            }
        }
    }
    catch (error) {
        const status = (_a = error === null || error === void 0 ? void 0 : error.data) === null || _a === void 0 ? void 0 : _a.status;
        if (status === "ZERO_RESULTS")
            errors_1.sendError.BadRequestError("Unsupported geo-coordinates. Please enter a valid location.");
        if (status === "REQUEST_DENIED")
            errors_1.sendError.unauthorizationError(error === null || error === void 0 ? void 0 : error.message);
        errors_1.sendError.serverError(error === null || error === void 0 ? void 0 : error.message);
    }
});
exports.getTravelTime = getTravelTime;
/** Returns shipment cost factor based on the travel time
 * @param travelTime in minutes
 * @param discount optional discount in percentage
 */
const getCostFactor = (travelTime, discount) => {
    let cost;
    if (travelTime <= 1) {
        cost = config_1.shipmentCosts.COST_PER_MINUTE;
    }
    else if (travelTime > 1 && travelTime <= 5) {
        cost = config_1.shipmentCosts.COST_ABOVE_1_BUT_NOT_5_MINUTES;
    }
    else if (travelTime > 5) {
        cost = config_1.shipmentCosts.COST_ABOVE_5_MINUTES;
    }
    if (discount) {
        cost = cost * (1 - discount / 100);
    }
    return cost;
};
exports.getCostFactor = getCostFactor;
/**
 * Calculates commission on a given amount based on the provided percentage
 * @param amount
 * @param percentage Defaults to 20%
 * @returns Calculated Commision
 */
function getCommission(amount, percentage = 20) {
    const commission = (amount * percentage) / 100;
    return parseFloat(commission.toFixed(2));
}
exports.getCommission = getCommission;
const uploadImageToCloudinary = (file, u_preset = "hireus-logistics") => __awaiter(void 0, void 0, void 0, function* () {
    const public_id = `IMG_${Date.now()}`;
    try {
        const uploadResponse = yield config_1.cloudinary.uploader.upload(file.path, {
            upload_preset: u_preset,
            resource_type: "image",
            public_id,
        });
        const avatar_url = uploadResponse.secure_url;
        return avatar_url;
    }
    catch (error) {
        console.log("Error uploading image to cloudinary :>> ", error);
        errors_1.sendError.badGatewayError("Failed to upload image. Please try again later.");
    }
});
exports.uploadImageToCloudinary = uploadImageToCloudinary;
const deleteImageFromCloudinary = (imgUrl, u_preset = "hireus-logistics") => __awaiter(void 0, void 0, void 0, function* () {
    const parts = imgUrl === null || imgUrl === void 0 ? void 0 : imgUrl.split("/");
    let fileName = "";
    if (parts)
        fileName = parts[(parts === null || parts === void 0 ? void 0 : parts.length) - 1].split(".")[0];
    const old_public_id = `${u_preset}/${fileName}`;
    try {
        yield config_1.cloudinary.uploader.destroy(old_public_id, {
            invalidate: true,
            resource_type: "image",
        });
    }
    catch (error) {
        console.log("Error deleting image from cloudinary :>> ", error);
    }
});
exports.deleteImageFromCloudinary = deleteImageFromCloudinary;
/**
 * Selectively updates properties that are allowed to be updated by the end user i.e shipment owner E.g `dropoff_location` ,`dropoff_location`, `sender`, `receiver`, properties, etc.
 * @param shipment
 * @param data
 * @returns updated shipment document
 */
const selectivelyUpdateShipment = (shipment, data) => __awaiter(void 0, void 0, void 0, function* () {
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
        errors_1.sendError.BadRequestError("That shipment covers zero distance. Adjust your location, and try again!");
    const { time: { valueInMinutes }, } = yield (0, exports.getTravelTime)(origin, destination);
    const shipment_cost = (0, exports.getCostFactor)(valueInMinutes);
    shipment.shipment_cost = shipment_cost;
    shipment.commission = getCommission(shipment_cost);
    // update shipment
    yield shipment.save({ validateBeforeSave: true });
    return shipment;
});
exports.selectivelyUpdateShipment = selectivelyUpdateShipment;
/**
 * Selectively updates properties that are allowed to be updated by the end user E.g `first_name` ,`last_name`, properties, etc.
 * @param user
 * @param data
 * @returns updated user document
 */
const selectivelyUpdateUserProfile = (user, data) => __awaiter(void 0, void 0, void 0, function* () {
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
    yield user.save({ validateBeforeSave: true });
    return user;
});
exports.selectivelyUpdateUserProfile = selectivelyUpdateUserProfile;
/**
 * Selectively updates properties that are allowed to be updated by the end user E.g `first_name` ,`last_name`, properties, etc.
 * @param rider
 * @param data
 * @returns updated rider document
 */
const selectivelyUpdateRiderProfile = (rider, data) => __awaiter(void 0, void 0, void 0, function* () {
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
        if (data.guarantor.name)
            rider.guarantor.name = data.guarantor.name;
        if (data.guarantor.phone)
            rider.guarantor.phone = data.guarantor.phone;
    }
    // update rider profile
    yield rider.save({ validateBeforeSave: true });
    return rider;
});
exports.selectivelyUpdateRiderProfile = selectivelyUpdateRiderProfile;
/**
 * Selectively updates properties that are allowed to be updated by the end user E.g `first_name` ,`last_name`, properties, etc.
 * @param rider
 * @param data
 * @returns updated rider document
 */
const selectivelyUpdateAgentProfile = (agent, data) => __awaiter(void 0, void 0, void 0, function* () {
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
    yield agent.save({ validateBeforeSave: true });
    return agent;
});
exports.selectivelyUpdateAgentProfile = selectivelyUpdateAgentProfile;
/**
 * Selectively updates properties that are allowed to be updated by the end user E.g `first_name` ,`last_name`, properties, etc.
 * @param rider
 * @param data
 * @returns updated rider document
 */
const selectivelyUpdateCompanyProfile = (company, data) => __awaiter(void 0, void 0, void 0, function* () {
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
    yield company.save({ validateBeforeSave: true });
    return company;
});
exports.selectivelyUpdateCompanyProfile = selectivelyUpdateCompanyProfile;
function calculateEstimatedDeliveryTime(acceptedAt, totalDurationSeconds) {
    const acceptedAtTime = acceptedAt.getTime(); // Get time in milliseconds
    const estimatedDeliveryTime = new Date(acceptedAtTime + totalDurationSeconds * 1000); // Convert duration to milliseconds and add
    return estimatedDeliveryTime;
}
exports.calculateEstimatedDeliveryTime = calculateEstimatedDeliveryTime;
const getMultiPointsTravelTimes = ({ riderLocation, pickupLocation, dropoffLocation, }) => __awaiter(void 0, void 0, void 0, function* () {
    var _b, _c, _d, _e, _f, _g, _h, _j, _k;
    const origins = `${riderLocation.lat},${riderLocation.lng}|${pickupLocation.lat},${pickupLocation.lng}`;
    const destinations = `${pickupLocation.lat},${pickupLocation.lng}|${dropoffLocation.lat},${dropoffLocation.lng}`;
    const url = `https://maps.googleapis.com/maps/api/distancematrix/json?units=metric&origins=${origins}&destinations=${destinations}&key=${config_1.envs.googleMapsApiKey}`;
    try {
        const response = yield axios_1.default.get(url);
        const data = response.data;
        if (data.status !== "OK")
            errors_1.sendError.BadRequestError(data === null || data === void 0 ? void 0 : data.error_message, data);
        // Extract and calculate travel times
        const riderToPickupDuration = data.rows[0].elements[0].duration.value; // in seconds
        const pickupToDropoffDuration = data.rows[1].elements[1].duration.value; // in seconds
        const totalDuration = riderToPickupDuration + pickupToDropoffDuration;
        return {
            riderToPickup: {
                text: (_e = (_d = (_c = (_b = data === null || data === void 0 ? void 0 : data.rows[0]) === null || _b === void 0 ? void 0 : _b.elements[0]) === null || _c === void 0 ? void 0 : _c.duration) === null || _d === void 0 ? void 0 : _d.text) === null || _e === void 0 ? void 0 : _e.replace("min", "minutes"),
                /** Value is in `seconds` */
                value: riderToPickupDuration,
            },
            pickupToDropoff: {
                text: (_j = (_h = (_g = (_f = data === null || data === void 0 ? void 0 : data.rows[1]) === null || _f === void 0 ? void 0 : _f.elements[1]) === null || _g === void 0 ? void 0 : _g.duration) === null || _h === void 0 ? void 0 : _h.text) === null || _j === void 0 ? void 0 : _j.replace("min", "minutes"),
                /** Value is in `seconds` */
                value: pickupToDropoffDuration,
            },
            totalDuration: {
                text: `${Math.ceil(totalDuration / 60)} minutes`,
                /** Value is in `seconds` */
                value: Math.ceil(totalDuration),
            },
        };
    }
    catch (error) {
        const status = (_k = error === null || error === void 0 ? void 0 : error.data) === null || _k === void 0 ? void 0 : _k.status;
        if (status === "ZERO_RESULTS")
            errors_1.sendError.BadRequestError("Unsupported geo-coordinates. Please enter a valid location.");
        if (status === "REQUEST_DENIED")
            errors_1.sendError.unauthorizationError(error === null || error === void 0 ? void 0 : error.message);
        errors_1.sendError.serverError(error === null || error === void 0 ? void 0 : error.message);
    }
});
exports.getMultiPointsTravelTimes = getMultiPointsTravelTimes;
/** Converts a `string` or `number` or `ObjectId` or `ObjectIdLike` into an **ObjectId Type** */
const makeObjectId = (inputId) => new mongoose_1.Types.ObjectId(inputId);
exports.makeObjectId = makeObjectId;
const initiateFlwPayment = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { data } = yield axios_1.default.post("https://api.flutterwave.com/v3/payments", payload, {
            headers: {
                Authorization: `Bearer ${config_1.envs.flwSecKey}`,
                "Content-Type": "application/json",
            },
        });
        return data.data.link;
    }
    catch (error) {
        console.log("error", error);
        errors_1.sendError.badGatewayError("An error occurred");
    }
});
exports.initiateFlwPayment = initiateFlwPayment;
const verifyFlwPayment = (id) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { data } = yield axios_1.default.get(`https://api.flutterwave.com/v3/transactions/${id}/verify`, {
            headers: {
                Authorization: `Bearer ${config_1.envs.flwSecKey}`,
                "Content-Type": "application/json",
            },
        });
        return data;
    }
    catch (error) {
        errors_1.sendError.badGatewayError("An error occurred");
    }
});
exports.verifyFlwPayment = verifyFlwPayment;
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
const makeLocCoords = (lng, lat, type = "Point") => {
    return { type, coordinates: [lng, lat] };
};
exports.makeLocCoords = makeLocCoords;
function reject() {
    errors_1.sendError.unauthorizationError("Sorry, we could not find that user in our records.");
}
exports.reject = reject;
//# sourceMappingURL=index.js.map