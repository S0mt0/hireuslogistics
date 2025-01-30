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
exports.shipmentService = exports.ShipmentService = void 0;
const model_1 = require("../model");
const library_1 = require("../../../../library");
const database_1 = require("../../../review/database");
const database_2 = require("../../../report/database");
const model_2 = require("../../../cancel-shipment/database/model");
const model_3 = require("../../../rider/database/model");
/** Shipment Service Class. */
class ShipmentService {
    constructor() {
        this.db = "Shipment";
        this.findActiveShipment = ({ shipmentId, userId, }) => __awaiter(this, void 0, void 0, function* () {
            const queryObject = { _id: shipmentId };
            if (userId) {
                queryObject.createdBy = userId;
            }
            const pipeline = [
                // Match shipments by shipmentId
                {
                    $match: queryObject,
                },
                // Lookup user based on createdBy in shipment
                {
                    $lookup: {
                        from: "users",
                        localField: "createdBy",
                        foreignField: "_id",
                        as: "user",
                    },
                },
                // Unwind the user array (assuming createdBy is a single reference)
                { $unwind: "$user" },
                // Lookup rider based on rider field in shipment
                {
                    $lookup: {
                        from: "riders",
                        localField: "rider",
                        foreignField: "_id",
                        as: "rider",
                    },
                },
                { $unwind: { path: "$rider", preserveNullAndEmptyArrays: true } },
                // Lookup company based on company_id in rider
                {
                    $lookup: {
                        from: "companies",
                        localField: "rider.company_id", // Assuming company_id is the field in rider
                        foreignField: "company_id", // Assuming company_id is the field in company
                        as: "company",
                    },
                },
                { $unwind: { path: "$company", preserveNullAndEmptyArrays: true } },
                // Project to shape the output object
                {
                    $project: {
                        shipment: {
                            _id: 1,
                            tracking_number: 1,
                            package_category: 1,
                            sender: 1,
                            receiver: 1,
                            other_category: 1,
                            description: 1,
                            payment: 1,
                            status: 1,
                            acceptedAt: 1,
                            deliveredAt: 1,
                            cancelledAt: 1,
                            estimatedDeliveryTime: 1,
                            estimatedDeliveryDuration: 1,
                            travelTimeMetadata: 1,
                            currency: 1,
                            reviewed: 1,
                            shipment_cost: 1,
                            commission: 1,
                            isCommissionPaid: 1,
                            rider: {
                                $cond: {
                                    if: { $eq: ["$rider", null] }, // Check if rider is null
                                    then: null,
                                    else: {
                                        _id: "$rider._id",
                                        first_name: "$rider.first_name",
                                        last_name: "$rider.last_name",
                                        email: "$rider.email",
                                        phone: "$rider.phone",
                                        avatartUrl: "$rider.avatartUrl",
                                        plate_number: "$rider.plate_number",
                                        bike_brand: "$rider.bike_brand",
                                        address: {
                                            latitude: "$rider.address.latitude",
                                            longitude: "$rider.address.longitude",
                                        },
                                    },
                                },
                            },
                            pickup_location: 1,
                            dropoff_location: 1,
                        },
                        user: {
                            first_name: "$user.first_name",
                            last_name: "$user.last_name",
                            email: "$user.email",
                        },
                        rider: {
                            $cond: {
                                if: { $eq: ["$rider", null] }, // Check if rider is null
                                then: null,
                                else: {
                                    first_name: "$rider.first_name",
                                    last_name: "$rider.last_name",
                                    email: "$rider.email",
                                    rider_id: "$rider.rider_id",
                                    fullName: "$rider.first_name $rider.last_name",
                                },
                            },
                        },
                        company: {
                            $cond: {
                                if: { $eq: ["$company", null] }, // Check if company is null
                                then: null,
                                else: {
                                    company_name: "$company.company_name",
                                    company_id: "$company.company_id",
                                    email: "$company.contact.email",
                                    phone: "$company.contact.phone",
                                },
                            },
                        },
                    },
                },
            ];
            // Execute the aggregation
            const result = (yield this.shipmentModel.aggregate(pipeline));
            if (result.length) {
                if (!result[0]["rider"]) {
                    library_1.sendError.BadRequestError("Oops! It seems like no rider has accepted this shipment yet, try again later.");
                }
                else {
                    return result[0];
                }
            }
            else {
                library_1.sendError.notfoundError("That shipment was not found in our records");
            }
        });
        this.shipmentModel = model_1.Shipment;
        this.riderModel = model_3.Rider;
        this.reportService = database_2.reportService;
        this.reviewService = database_1.reviewService;
        this.cReasonModel = model_2.CancellationReason;
    }
    /**
     * Creates a new shipment in the database
     * @returns Shipment Document */
    addShipment(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const shipmentExists = yield this.shipmentModel.findOne({
                description: data.description,
                package_category: data.package_category,
                "receiver.name": data.receiver.name,
                "sender.name": data.sender.name,
                "dropoff_location.latitude": data.dropoff_location.latitude,
                "pickup_location.latitude": data.pickup_location.latitude,
                "dropoff_location.longitude": data.dropoff_location.longitude,
                "pickup_location.longitude": data.pickup_location.longitude,
            });
            if (shipmentExists)
                library_1.sendError.duplicateRequestError();
            const shipment = yield this.shipmentModel.create(data);
            return shipment;
        });
    }
    /** deletes a shipment in the database */
    deleteShipment({ shipmentId, userId, }) {
        return __awaiter(this, void 0, void 0, function* () {
            const data = yield this.shipmentModel
                .findOneAndDelete({
                createdBy: userId,
                _id: shipmentId,
                status: "pending",
            })
                .exec();
            if (!data)
                library_1.sendError.BadRequestError("Only pending shipments can be deleted");
        });
    }
    /**
     * Finds a shipment in the database
     * @returns Shipment Document */
    findShipment({ shipmentId, userId, query, }) {
        return __awaiter(this, void 0, void 0, function* () {
            const queryObject = { _id: shipmentId };
            if (userId) {
                queryObject.createdBy = userId;
            }
            let result = this.shipmentModel.findOne(queryObject);
            if (query === null || query === void 0 ? void 0 : query.fields) {
                const fieldsList = query.fields.split(",").join(" ");
                result = result.select(fieldsList);
            }
            const shipment = yield result;
            if (!shipment)
                library_1.sendError.notfoundError("That shipment was not found!");
            return shipment;
        });
    }
    /** Finds all shipment with support for sorting, filtering, and field selection */
    findAllShipment(createdBy, query) {
        return __awaiter(this, void 0, void 0, function* () {
            const { sort, fields, status } = query;
            if ((query === null || query === void 0 ? void 0 : query.page) < 1 || (query === null || query === void 0 ? void 0 : query.limit) < 1)
                library_1.sendError.BadRequestError("'limit' or 'page' query params must be positive numbers");
            let result = this.shipmentModel.find();
            // filtering
            if (createdBy) {
                result = result.where("createdBy").equals(createdBy);
            }
            if (status && library_1.allowedShipmentStati.includes(status.toLowerCase())) {
                result = result.where("status").equals(status.toLowerCase());
            }
            // sorting
            if (sort) {
                const sortList = sort.split(",").join(" ");
                result = result.sort(sortList);
            }
            else {
                result = result.sort("-createdAt"); // By default, shipments will be sorted by time of creation in descending order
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
            const totalDocsInDB = yield model_1.Shipment.countDocuments({ createdBy });
            return { totalDocsInDB, shipments };
        });
    }
    /** Updates a shipment */
    editShipment({ data, shipmentId, userId, }) {
        return __awaiter(this, void 0, void 0, function* () {
            const shipment = yield this.shipmentModel.findOne({
                _id: shipmentId,
                createdBy: userId,
            });
            if (!shipment)
                library_1.sendError.notfoundError("That shipment was not found.");
            if (shipment.status !== "pending")
                library_1.sendError.BadRequestError("Sorry, you can only update a pending shipment.");
            const updated_shipment = yield (0, library_1.selectivelyUpdateShipment)(shipment, data);
            return updated_shipment;
        });
    }
    /** Adds a reason for cancelling shipment */
    addReasons(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const reasonExists = yield this.cReasonModel.findOne(data);
            if (reasonExists)
                library_1.sendError.duplicateRequestError();
            return yield this.cReasonModel.create(data);
        });
    }
    findShipmentByTracking(trackingNumber) {
        return __awaiter(this, void 0, void 0, function* () {
            // Check if tracking number is provided
            if (!trackingNumber)
                library_1.sendError.BadRequestError("Tracking number is required");
            try {
                // Query the database to find the shipment by tracking number
                const shipment = yield model_1.Shipment.findOne({ tracking_number: trackingNumber });
                // If the shipment is not found, throw an error
                if (!shipment)
                    library_1.sendError.notfoundError("Shipment not found with the provided tracking number");
                // Return the found shipment
                return shipment;
            }
            catch (error) {
                // Handle any unexpected errors
                return library_1.sendError.serverError("Something went wrong while fetching the shipment");
            }
        });
    }
}
exports.ShipmentService = ShipmentService;
/** Instance of the ShipmentService class used to handle shipment-related database queries */
exports.shipmentService = new ShipmentService();
//# sourceMappingURL=index.js.map