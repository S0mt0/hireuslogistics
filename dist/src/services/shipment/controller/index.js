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
exports.controller = exports.ShipmentController = void 0;
const http_status_codes_1 = require("http-status-codes");
const date_fns_1 = require("date-fns");
const service_1 = require("../database/service");
const library_1 = require("../../../library");
const config_1 = require("../../../config");
class ShipmentController {
    constructor() {
        /**
         * Creates a new shipment
         * @route {POST} /api/v1/shipment
         * @access protected
         */
        this.createShipment = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const user = req.session.user;
            const originLat = req.body.pickup_location.latitude;
            const originLng = req.body.pickup_location.longitude;
            const destinationLat = req.body.dropoff_location.latitude;
            const destinationLng = req.body.dropoff_location.longitude;
            const origin = `${originLat},${originLng}`;
            const destination = `${destinationLat},${destinationLng}`;
            if (origin == destination)
                library_1.sendError.BadRequestError("That shipment covers zero distance. Adjust your location, and try again!");
            const { time: { valueInMinutes }, } = yield (0, library_1.getTravelTime)(origin, destination);
            let shipment_cost = (0, library_1.getCostFactor)(valueInMinutes);
            if (user.subscription && user.subscription.active) {
                shipment_cost = (0, library_1.getCostFactor)(valueInMinutes, +user.subscription.discount);
            }
            // Check if the delivery type is "express" and add 500 Naira to the shipment cost
            if (req.body.deliveryType === "express") {
                shipment_cost += 500;
            }
            // update shipment's intrinsic properties
            const data = Object.assign(Object.assign({}, req.body), { createdBy: user._id, tracking_number: (0, library_1.getRandomNumbers)(10).code.toString(), shipment_cost, commission: (0, library_1.getCommission)(shipment_cost) });
            const shipment = yield this.service.addShipment(data);
            return res.status(http_status_codes_1.StatusCodes.CREATED).json({
                success: true,
                message: "Shipment created successfully",
                data: { shipment },
            });
        });
        /**
         * Updates a single shipment
         * @route {PATCH} /api/v1/shipment/:shipmentId
         * @access protected
         */
        this.updateShipment = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { userId } = req.user;
            const { shipmentId } = req.params;
            if (!shipmentId)
                library_1.sendError.BadRequestError("Missing shipment id");
            (0, library_1.validateObjectId)(shipmentId);
            const updated_shipment = yield this.service.editShipment({
                data: req.body,
                shipmentId,
                userId,
            });
            return res.status(http_status_codes_1.StatusCodes.CREATED).json({
                success: true,
                message: "Shipment updated successfully",
                data: { shipment: updated_shipment },
            });
        });
        /**
         * Fetches a single shipment by its id
         * @route {GET} /api/v1/shipment/:shipmentId
         * @access protected
         */
        this.getSingleShipment = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { userId } = req.user;
            const { shipmentId } = req.params;
            const query = req.query;
            if (!shipmentId)
                library_1.sendError.BadRequestError("Missing shipment id");
            (0, library_1.validateObjectId)(shipmentId);
            const shipment = yield this.service.findShipment({
                shipmentId,
                userId,
                query,
            });
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                data: { shipment },
            });
        });
        /**
         * deletes a shipment
         * @route {DELETE} /api/v1/shipment/:shipmentId
         * @access protected
         */
        this.deleteShipment = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { userId } = req.user;
            const { shipmentId } = req.params;
            if (!shipmentId)
                library_1.sendError.BadRequestError("Missing shipment id");
            (0, library_1.validateObjectId)(shipmentId);
            yield this.service.deleteShipment({
                shipmentId,
                userId,
            });
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: "Shipment deleted successfully",
            });
        });
        /**
         * Fetches all shipment
         * @route {GET} /api/v1/shipment
         * @access protected
         */
        this.getAllShipment = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { userId } = req.user;
            const query = req.query;
            const { shipments, totalDocsInDB } = yield this.service.findAllShipment(userId, query);
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                data: {
                    totalDocsInDB,
                    nbHits: shipments.length,
                    all_shipment: shipments,
                },
            });
        });
        this.reviewShipment = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { shipmentId } = req.params;
            const { userId } = req.user;
            if (!shipmentId)
                library_1.sendError.BadRequestError("Missing shipment id");
            (0, library_1.validateObjectId)(shipmentId);
            const foundShipment = yield this.service.findShipment({
                shipmentId,
                userId,
            });
            if (!foundShipment)
                library_1.sendError.notfoundError("That shipment was not found");
            if (foundShipment.status !== "delivered")
                library_1.sendError.BadRequestError("Sorry, you can only review a completed shipment. Try again later.");
            const data = Object.assign(Object.assign({ reviewedBy: userId, shipmentId }, req.body), { riderId: foundShipment.rider });
            const review = yield this.service.reviewService.addReview(data);
            foundShipment.reviewed = true;
            yield foundShipment.save();
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: "Review submission was successful",
                data: { review },
            });
        });
        /**
         * Handles request to cancel a shipment and also cancellation reasons
         * @route {POST} /api/v1/shipment/:shipmentId/cancel
         * @access protected
         */
        this.cancelShipment = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { userId } = req.user;
            const { shipmentId } = req.params;
            if (!shipmentId)
                library_1.sendError.BadRequestError("Missing shipment id");
            (0, library_1.validateObjectId)(shipmentId);
            const { shipment, rider, user, ridersCompany } = yield this.service.findActiveShipment({
                shipmentId,
                userId,
            });
            console.log("shipment :>> ", shipment);
            console.log("ridersCompany :>> ", ridersCompany);
            console.log("rider :>> ", rider);
            if (shipment.status === "cancelled")
                library_1.sendError.duplicateRequestError("This shipment is already cancelled");
            if (shipment.status === "delivered")
                library_1.sendError.BadRequestError("This shipment cannot be cancelled.");
            if (shipment.status === "ongoing" && shipment.rider) {
                const riderCoordinates = `${rider.address.latitude},${rider.address.longitude}`;
                const dropoffCoordinates = `${shipment.dropoff_location.latitude},${shipment.dropoff_location.longitude}`;
                const { distance: { distanceInMeters }, } = yield (0, library_1.getTravelTime)(dropoffCoordinates, riderCoordinates);
                // const now = Date.now();
                // const timeRange =
                //   shipment.estimatedDeliveryTime.getTime() + 5 * 60 * 1000;
                if (distanceInMeters <= 200) {
                    // If this condition is met, it means that the rider is within 200 meters or 0.2 kilometers of the shipment dropoff zone. This most likely means that the rider has delivered the package but wants to cheat the system by convincing the user to cancel the shipment.
                    if (rider.status !== "suspended" &&
                        rider.defaultCount < config_1.MAX_DEFAULT_COUNT) {
                        rider.defaultCount += 1;
                        const now = new Date(Date.now());
                        if (rider.defaultCount === 3) {
                            rider.status = "suspended";
                            rider.suspendedAt = now;
                            // After suspension, a rider's account gets reactivated in exactly 1 week by default
                            rider.unsuspendAt = (0, date_fns_1.addWeeks)(now, 1);
                        }
                        yield rider.save();
                        if (rider.defaultCount === config_1.MAX_DEFAULT_COUNT &&
                            rider.status === "suspended") {
                            // Next:  Send them a suspension email telling them that their account has been found to violate the company's terms of service and community guideline and therefore suspended for 2 weeks.
                            // Also send the associated company a copy of the mail informing them of the suspension of one of their riders
                        }
                    }
                }
                else {
                    // If shipment status is "ongoing", it means the rider is in possession of the package and it's almost uncommon for a user to forego their property. So user will most likely let the shipment to get delivered. But in case they go ahead to cancel their shipment, and this happens up to 3 times, they get suspended.
                    if (user.status !== "suspended" &&
                        user.defaultCount < config_1.MAX_DEFAULT_COUNT) {
                        user.defaultCount = user.defaultCount + 1;
                        const now = new Date(Date.now());
                        if (user.defaultCount === 3) {
                            user.status = "suspended";
                            user.suspendedAt = now;
                            // After suspension, a user's account gets reactivated in exactly 1 week by default
                            user.unsuspendAt = (0, date_fns_1.addWeeks)(now, 1);
                        }
                        yield user.save();
                        if (user.defaultCount === config_1.MAX_DEFAULT_COUNT &&
                            user.status === "suspended") {
                            // Next:  Send them a suspension email telling them that their account has been found to violate the company's terms of service and community guideline and therefore suspended for 2 weeks
                        }
                    }
                }
            }
            if (shipment.status === "accepted" || shipment.status === "ongoing") {
                shipment.estimatedDeliveryDuration = null;
                shipment.estimatedDeliveryTime = null;
                shipment.travelTimeMetadata.pickupToDropoff.text = null;
                shipment.travelTimeMetadata.pickupToDropoff.value = null;
                shipment.travelTimeMetadata.riderToPickup.text = null;
                shipment.travelTimeMetadata.riderToPickup.value = null;
                shipment.travelTimeMetadata.totalDuration.text = null;
                shipment.travelTimeMetadata.totalDuration.value = null;
            }
            // shipment.rider = null;
            shipment.status = "cancelled";
            shipment.cancelledAt = new Date(Date.now());
            yield shipment.save({ validateBeforeSave: false });
            yield this.service.addReasons(Object.assign(Object.assign({}, req.body), { shipmentId }));
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: "Your shipment has been cancelled",
                data: { shipment },
            });
        });
        /**
         * Handles request to resume a shipment after it was previously cancelled
         * @route {GET} /api/v1/shipment/:shipmentId/resume
         * @access protected
         */
        this.resumeShipment = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { userId } = req.user;
            const { shipmentId } = req.params;
            if (!shipmentId)
                library_1.sendError.BadRequestError("Missing shipment id");
            (0, library_1.validateObjectId)(shipmentId);
            const shipment = yield this.service.findShipment({ shipmentId, userId });
            if (!shipment)
                library_1.sendError.notfoundError("That shipment was not found");
            if (shipment.status !== "cancelled" && shipment.status !== "delivered")
                library_1.sendError.BadRequestError("This shipment is active. Only cancelled shipments can be resumed.");
            shipment.status = "pending";
            shipment.cancelledAt = null;
            shipment.rider = null;
            yield shipment.save({ validateBeforeSave: false });
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: "Your shipment is now pending.",
                data: { shipment },
            });
        });
        this.service = service_1.shipmentService;
    }
}
exports.ShipmentController = ShipmentController;
/** Class containing all shipment routes handlers */
exports.controller = new ShipmentController();
//# sourceMappingURL=index.js.map