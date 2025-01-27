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
exports.calculateShipmentCost = void 0;
const http_status_codes_1 = require("http-status-codes");
const library_1 = require("../library");
const calculateShipmentCost = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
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
    res.status(http_status_codes_1.StatusCodes.CREATED).json({
        success: true,
        message: "Calculation completed",
        data: { shipment_cost },
    });
});
exports.calculateShipmentCost = calculateShipmentCost;
//# sourceMappingURL=shipment.js.map