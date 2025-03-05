import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import { CustomRequest } from "../types";
import { getCostFactor, getTravelTime, sendError } from "../library";

export const calculateShipmentCost = async (
  req: CustomRequest,
  res: Response
) => {
  const user = req.session.user;

  const originLat = req.body.pickup_location.latitude;
  const originLng = req.body.pickup_location.longitude;

  const destinationLat = req.body.dropoff_location.latitude;
  const destinationLng = req.body.dropoff_location.longitude;

  const origin = `${originLat},${originLng}`;
  const destination = `${destinationLat},${destinationLng}`;

  if (origin == destination)
    sendError.BadRequestError(
      "That shipment covers zero distance. Adjust your location, and try again!"
    );

  const {
    time: { valueInMinutes },
    distance: { distanceInKilometers },
  } = await getTravelTime(origin, destination);

  let shipment_cost = getCostFactor(valueInMinutes, distanceInKilometers);

  if (user.subscription && user.subscription.active) {
    shipment_cost = getCostFactor(
      valueInMinutes,
      distanceInKilometers,
      +user.subscription.discount
    );
  }

  // Check if the delivery type is "express" and add 500 Naira to the shipment cost
  if (req.body.deliveryType === "express") {
    shipment_cost += 500;
  }

  res.status(status.CREATED).json({
    success: true,
    message: "Calculation completed",
    data: { shipment_cost },
  });
};
