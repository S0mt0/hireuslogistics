"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.riderService = exports.RiderService = void 0;
const validator_1 = require("validator");
const database_1 = require("../../../company/database");
const library_1 = require("../../../../library");
const model_1 = require("../model");
const model_2 = require("../../../report/database/model");
const model_3 = require("../../../review/database/model");
const model_4 = require("../../../shipment/database/model");
const config_1 = require("../../../../config");
/** Rider service class. */
class RiderService {
    constructor() {
        this.db = "Rider";
        /** Updates rider password
         * @returns Rider Document
         */
        this.resetPassword = (data) => __awaiter(this, void 0, void 0, function* () {
            const foundRider = yield this.riderModel.findById(data === null || data === void 0 ? void 0 : data.userId);
            if (!foundRider)
                (0, library_1.reject)();
            foundRider.password = data.new_password;
            yield foundRider.save();
            return foundRider;
        });
        /** Updates rider password
         * @returns Rider Document */
        this.updatePassword = (riderId, data) => __awaiter(this, void 0, void 0, function* () {
            const foundRider = yield this.riderModel.findById(riderId);
            if (!foundRider)
                library_1.sendError.notfoundError("We could not find that rider in our database");
            const oldPasswordIsValid = yield foundRider.verifyPassword(data.old_password);
            if (!oldPasswordIsValid)
                library_1.sendError.BadRequestError("Current password is incorrect");
            foundRider.password = data.new_password;
            yield foundRider.save();
            return foundRider;
        });
        /** Updates rider address
         * @returns Rider Document */
        this.updateAddress = (riderId, data) => __awaiter(this, void 0, void 0, function* () {
            const foundRider = yield this.riderModel.findById(riderId);
            if (!foundRider)
                library_1.sendError.notfoundError("We could not find that rider in our database");
            foundRider.address = data;
            foundRider.defaultAddress = false;
            yield foundRider.save();
            return foundRider;
        });
        /** Finds all shipment close to a rider
         * @returns Shipment Documents
         */
        this.getShipmentsWithin = ({ query, rider, }) => __awaiter(this, void 0, void 0, function* () {
            if (rider.status === "suspended")
                library_1.sendError.unauthorizationError("Your account has been suspended👊🚫! Please contact the admin.");
            if (!rider.address || !Object.values(rider.address).length)
                library_1.sendError.BadRequestError("Hey champ, you have to update your address in order to see shipments closest to you.");
            if (rider.presence === "offline")
                library_1.sendError.BadRequestError("Hey champ, kindly set your presence to 'online'.");
            let radiusInMeters = config_1.RIDER_SHIPMENT_PROXIMITY; // 5km radius
            let coordinates = rider.address.location.coordinates;
            const { radius, lng, lat } = query;
            if (radius) {
                radius.trim();
                if (isNaN(radius))
                    library_1.sendError.BadRequestError("`radius` must be a number");
                radiusInMeters = parseInt(radius);
            }
            if (lng && lat) {
                lng.trim();
                lat.trim();
                if (isNaN(parseFloat(lat) || parseFloat(lng)))
                    library_1.sendError.BadRequestError("`lng` or `lat` must be a number");
                coordinates = [parseFloat(lng), parseFloat(lat)];
            }
            // pagination
            const page = Number(query === null || query === void 0 ? void 0 : query.page) || 1;
            const limit = Number(query === null || query === void 0 ? void 0 : query.limit) || 10;
            const skip = (page - 1) * limit;
            const pipeline = [
                {
                    $geoNear: {
                        near: {
                            type: "Point",
                            coordinates,
                        },
                        distanceField: "distanceInMeters", // Distance in meters,
                        maxDistance: radiusInMeters,
                        spherical: true,
                        key: "pickup_location.location", // Specify the index to use
                    },
                },
                {
                    $addFields: {
                        distanceAway: {
                            kilometers: { $divide: ["$distanceInMeters", 1000] }, // Distance in kilometers
                            meters: "$distanceInMeters", // Distance in meters
                        },
                        // totalDocsInDB: {
                        //   $countDocuments: "$",
                        // },
                    },
                },
                { $match: { status: "pending" } },
                { $skip: skip },
                { $limit: limit },
                {
                    $project: {
                        _id: 1,
                        distanceAway: 1,
                        tracking_number: 1,
                        package_category: 1,
                        other_category: 1,
                        description: 1,
                        payment: 1,
                        status: 1,
                        currency: 1,
                        shipment_cost: 1,
                        commission: 1,
                        sender: { name: 1 },
                        receiver: { name: 1 },
                        pickup_location: {
                            longitude: 1,
                            latitude: 1,
                            address_text: 1,
                            country: 1,
                            state: 1,
                        },
                        dropoff_location: {
                            longitude: 1,
                            latitude: 1,
                            address_text: 1,
                            country: 1,
                            state: 1,
                        },
                    },
                },
            ];
            // Execute the aggregation
            const shipments = yield this.shipmentModel.aggregate(pipeline);
            return { shipments, page };
        });
        this.acceptShipment = ({ rider, shipmentId, }) => __awaiter(this, void 0, void 0, function* () {
            if (rider.status === "suspended")
                library_1.sendError.unauthorizationError("Your account has been suspended👊🚫! Please contact the admin.");
            if (!rider.address || !Object.values(rider.address).length)
                library_1.sendError.BadRequestError("Hey champ, you have to update your address in order to accept any shipments.");
            // if (!rider.verified_kyc)
            //   sendError.BadRequestError(
            //     "Hey there, kindly complete your KYC verification."
            //   );
            if (rider.presence === "offline")
                library_1.sendError.BadRequestError("Hey champ, kindly set your presence to 'online'.");
            if (rider.engaged)
                library_1.sendError.BadRequestError("You are currently engaged with a shipment.");
            const shipment = yield this.shipmentModel.findById(shipmentId);
            if (!shipment)
                library_1.sendError.notfoundError("We did not find that shipment in our records.");
            if (shipment.status !== "pending")
                library_1.sendError.BadRequestError("Sorry, this shipment is no longer available. Try again.");
            const data = {
                riderLocation: {
                    lat: rider.address.latitude,
                    lng: rider.address.longitude,
                },
                pickupLocation: {
                    lat: shipment.pickup_location.latitude,
                    lng: shipment.pickup_location.longitude,
                },
                dropoffLocation: {
                    lat: shipment.dropoff_location.latitude,
                    lng: shipment.dropoff_location.longitude,
                },
            };
            const acceptedAt = new Date(Date.now());
            const travelTimes = yield (0, library_1.getMultiPointsTravelTimes)(data);
            const estimatedDeliveryTime = (0, library_1.calculateEstimatedDeliveryTime)(acceptedAt, travelTimes.totalDuration.value);
            shipment.status = "accepted";
            shipment.acceptedAt = acceptedAt;
            shipment.rider = rider._id;
            shipment.estimatedDeliveryDuration = travelTimes.totalDuration.text;
            shipment.estimatedDeliveryTime = estimatedDeliveryTime;
            shipment.travelTimeMetadata = travelTimes;
            yield shipment.save();
            return shipment;
        });
        this.updateStatus = ({ rider, shipmentId, data, }) => __awaiter(this, void 0, void 0, function* () {
            if (rider.status === "suspended")
                library_1.sendError.unauthorizationError("Your account has been suspended👊🚫! Please contact the admin.");
            if (!rider.address || !Object.values(rider.address).length)
                library_1.sendError.BadRequestError("Hey champ, kindly update your address to continue.");
            // if (!rider.verified_kyc)
            //   sendError.BadRequestError(
            //     "Hey there, kindly complete your KYC verification."
            //   );
            if (rider.presence === "offline")
                library_1.sendError.BadRequestError("Hey champ, kindly set your presence to 'online'.");
            const shipment = yield this.shipmentModel.findOne({
                _id: shipmentId,
                rider: rider._id,
            });
            if (!shipment)
                library_1.sendError.notfoundError("Sorry we did not find this shipment in our records.");
            if (!shipment.rider.equals(rider._id))
                library_1.sendError.unauthorizationError(`Sorry, but you did not accept this shipment - #${shipment.tracking_number}`);
            if (shipment.status !== "accepted" && shipment.status !== "ongoing")
                library_1.sendError.BadRequestError("Sorry, you can only update an ongoing or recently accepted shipment.");
            if (data.status === "delivered") {
                shipment.deliveredAt = new Date(Date.now());
                rider.engaged = false;
                rider.outstanding_commision += shipment.commission;
                yield rider.save();
            }
            shipment.status = data.status;
            yield shipment.save();
            return shipment;
        });
        this.getAllHistory = ({ query, riderId, }) => __awaiter(this, void 0, void 0, function* () {
            const { sort, fields, status } = query;
            if ((query === null || query === void 0 ? void 0 : query.page) < 1 || (query === null || query === void 0 ? void 0 : query.limit) < 1)
                library_1.sendError.BadRequestError("'limit' or 'page' query params must be positive integers");
            const queryObject = { rider: riderId };
            if (status && library_1.allowedShipmentStati.includes(status.toLowerCase())) {
                queryObject.status = status;
            }
            let result = this.shipmentModel.find(queryObject);
            // sorting
            if (sort) {
                const sortList = sort.split(",").join(" ");
                result = result.sort(sortList);
            }
            else {
                result = result.sort("createdAt"); // By default, shipments will be sorted by time of creation
            }
            // fields selection
            if (fields) {
                const fieldsList = fields.split(",").join(" ");
                result = result.select(fieldsList);
            }
            // pagination
            const page = Number(query === null || query === void 0 ? void 0 : query.page) || 1;
            const limit = Number(query === null || query === void 0 ? void 0 : query.limit) || 10;
            const skip = (page - 1) * limit;
            result = result.skip(skip).limit(limit); // By default, only the first page of 10 documents will be returned
            const shipments = yield result;
            const totalDocsInDB = yield model_4.Shipment.countDocuments({ rider: riderId });
            return { totalDocsInDB, nbHits: shipments.length, page, shipments };
        });
        this.getSingleHistory = ({ riderId, shipmentId, }) => __awaiter(this, void 0, void 0, function* () {
            const shipment = yield this.shipmentModel
                .findOne({ rider: riderId, _id: shipmentId })
                .select("-createdBy -_id");
            if (!shipment)
                library_1.sendError.notfoundError("We did not find that shipment in our records.");
            return shipment;
        });
        this.lookupRider = (userId, query) => __awaiter(this, void 0, void 0, function* () {
            const { sort } = query;
            // pagination
            const page = Number(query === null || query === void 0 ? void 0 : query.page) || 1;
            const limit = Number(query === null || query === void 0 ? void 0 : query.limit) || 10;
            const skip = (page - 1) * limit;
            let reportResult = model_2.Report.find({ riderId: userId });
            let reviewResult = model_3.Review.find({ riderId: userId });
            // sorting
            if (sort) {
                const sortList = sort.split(",").join(" ");
                reportResult = reportResult.sort(sortList);
                reviewResult = reviewResult.sort(sortList);
            }
            else {
                reportResult = reportResult.sort("-createdAt");
                reviewResult = reviewResult.sort("-createdAt");
            }
            reportResult = reportResult.skip(skip).limit(limit);
            reviewResult = reviewResult.skip(skip).limit(limit);
            const reports = yield reportResult;
            const reviews = yield reviewResult;
            const total_reviews = yield model_3.Review.countDocuments({ riderId: userId });
            const total_reports = yield model_2.Report.countDocuments({ riderId: userId });
            const total_delivered_shipments = yield model_4.Shipment.countDocuments({
                rider: userId,
                status: "delivered",
            });
            const total_shipment_pending = yield model_4.Shipment.countDocuments({
                rider: userId,
                status: "pending",
            });
            const total_shipment_canceled = yield model_4.Shipment.countDocuments({
                rider: userId,
                status: "canceled",
            });
            const delivered_shipments = yield model_4.Shipment.find({ rider: userId, status: "delivered" })
                .skip(skip)
                .limit(limit)
                .sort("-createdAt");
            const pending_shipments = yield model_4.Shipment.find({ rider: userId, status: "pending" })
                .skip(skip)
                .limit(limit)
                .sort("-createdAt");
            const canceled_shipments = yield model_4.Shipment.find({ rider: userId, status: "canceled" })
                .skip(skip)
                .limit(limit)
                .sort("-createdAt");
            const summary = [
                { title: "Total Shipment Delivered", total: total_delivered_shipments, shipments: delivered_shipments },
                { title: "Total Shipment Pending", total: total_shipment_pending, shipments: pending_shipments },
                { title: "Total Shipment Rejected", total: total_shipment_canceled, shipments: canceled_shipments }
            ];
            return { summary, reports, reviews };
        });
        this.riderModel = model_1.Rider;
        this.companyModel = database_1.CompanyAccount;
        this.reportModel = model_2.Report;
        this.shipmentModel = model_4.Shipment;
    }
    /** Creates and returns a new rider document */
    createAccount(data, company) {
        return __awaiter(this, void 0, void 0, function* () {
            // step 1: check for duplicate account
            const accountExists = yield this.riderModel.findOne({
                email: data === null || data === void 0 ? void 0 : data.email,
            });
            if (accountExists)
                library_1.sendError.duplicateRequestError("Email already in use. Please log in, or try again.");
            // step 2: create a new rider
            const rider = yield this.riderModel.create(Object.assign(Object.assign({}, data), { company: company === null || company === void 0 ? void 0 : company._id, company_id: company.company_id, password: data.plate_number }));
            return rider;
        });
    }
    /** Authenticates rider email */
    authenticateEmail(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const foundRider = yield this.findByEmail(data === null || data === void 0 ? void 0 : data.email);
            if ((data === null || data === void 0 ? void 0 : data.verification_code.toString()) !== (data === null || data === void 0 ? void 0 : data.code.toString()))
                library_1.sendError.BadRequestError("Oops! That code was not a match, try again.");
            foundRider.verified_email = true;
            yield foundRider.save();
            return foundRider;
        });
    }
    /**
     * @note Authentication is the process of *verifying* the **identity** of the client making a request to the server. This `function` therefore is for validating the provided `data` against the database.
     * @param data *{ email, password }*
     * @returns Rider Document */
    authenticate({ login, password, }) {
        return __awaiter(this, void 0, void 0, function* () {
            let query = {};
            let message = "Invalid credentials";
            if ((0, validator_1.isEmail)(login)) {
                query.email = login;
                message = "Invalid email or password";
            }
            else {
                query.rider_id = login;
                message = "Invalid Rider ID or password";
            }
            const foundRider = yield this.riderModel.findOne(query);
            if (!foundRider)
                library_1.sendError.unauthorizationError(message);
            const passwordIsValid = yield foundRider.verifyPassword(password);
            if (!passwordIsValid)
                library_1.sendError.unauthorizationError(message);
            return foundRider;
        });
    }
    /** Finds a rider OR account by their email address */
    findByEmail(email) {
        return __awaiter(this, void 0, void 0, function* () {
            const foundRider = yield this.riderModel.findOne({ email });
            if (!foundRider)
                library_1.sendError.notfoundError("Sorry, we could not find this rider in our database.");
            return foundRider;
        });
    }
    /** Adds a rider's report */
    addReport(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const reportExists = yield this.reportModel.findOne(data);
            if (reportExists)
                library_1.sendError.duplicateRequestError();
            return yield this.reportModel.create(data);
        });
    }
    /** Finds a rider OR account by their id */
    findByRiderId(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.riderModel.findById(id);
        });
    }
    /** Verifies code for request to reset forgotten password
     * @returns access token */
    verifyPasswordResetCode(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const foundRider = yield this.findByEmail(data.email);
            if (data.password_reset_code.toString() !== data.code.toString())
                library_1.sendError.BadRequestError("Oops! That code was not a match, try again.");
            if (Date.now() > data.expiresAt)
                library_1.sendError.BadRequestError("Sorry, that code expired. Try again.");
            return foundRider.createAccessToken();
        });
    }
    /**
     * Finds nearby riders based on user location or fallback to query coordinates
     * @param query User query parameters (with lat, lng, radius)
     * @param user User details (including address)
     * @returns Nearby riders
     */
    getNearbyRiders({ query, user, }) {
        return __awaiter(this, void 0, void 0, function* () {
            // Extract coordinates from the user's address if available
            const userCoordinates = user.addresses.map((val) => ({
                latitude: val.latitude,
                longitude: val.longitude,
            }));
            let defaultCoordinates = null;
            // Use the user's last address as the default if available
            if (userCoordinates.length > 0) {
                const { latitude, longitude } = userCoordinates[userCoordinates.length - 1];
                if (latitude !== undefined && longitude !== undefined) {
                    defaultCoordinates = [longitude, latitude];
                }
            }
            // Validate the query coordinates
            const { radius, lng, lat } = query || {};
            let coordinates = defaultCoordinates;
            // Override coordinates if valid lat/lng are provided in the query
            if (lng && lat) {
                if (isNaN(parseFloat(lat)) || isNaN(parseFloat(lng))) {
                    library_1.sendError.BadRequestError("`lat` or `lng` must be valid numbers");
                }
                else {
                    coordinates = [parseFloat(lng.trim()), parseFloat(lat.trim())];
                }
            }
            else if (!defaultCoordinates) {
                // If no user address and no query coordinates, throw an error
                library_1.sendError.BadRequestError("No valid location provided to find nearby riders.");
            }
            // Set the search radius in meters
            let radiusInMeters = config_1.USER_PROXIMITY; // Default 5km
            if (radius) {
                if (isNaN(radius)) {
                    library_1.sendError.BadRequestError("`radius` must be a number");
                }
                else {
                    radiusInMeters = parseInt(radius.trim(), 10);
                }
            }
            // Pagination logic
            const page = Number(query === null || query === void 0 ? void 0 : query.page) || 1;
            const limit = Number(query === null || query === void 0 ? void 0 : query.limit) || 10;
            const skip = (page - 1) * limit;
            // MongoDB aggregation pipeline to find nearby riders
            const pipeline = [
                {
                    $geoNear: {
                        near: {
                            type: "Point",
                            coordinates,
                        },
                        distanceField: "distanceInMeters",
                        maxDistance: radiusInMeters,
                        spherical: true,
                        key: "address.location", // Ensure riders have `address.location`
                    },
                },
                {
                    $addFields: {
                        distanceAway: {
                            kilometers: { $divide: ["$distanceInMeters", 1000] },
                            meters: "$distanceInMeters",
                        },
                    },
                },
                {
                    $match: { status: "active", presence: "online" }, // Filter active and online riders
                },
                { $skip: skip },
                { $limit: limit },
                {
                    $project: {
                        _id: 1,
                        name: 1,
                        email: 1,
                        status: 1,
                        distanceAway: 1,
                        location: 1,
                    },
                },
            ];
            // Execute the aggregation pipeline to find nearby riders
            const riders = yield model_1.Rider.aggregate(pipeline);
            return { riders, page };
        });
    }
}
exports.RiderService = RiderService;
/**
 * Instance of the RiderService class used to handle rider-related database queries
 * @instance {RiderService}
 */
exports.riderService = new RiderService();
//# sourceMappingURL=index.js.map