import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";
import { addWeeks } from "date-fns";

import { ShipmentService, shipmentService } from "../database/service";
import { User } from "../../users/database/model";

import { CustomRequest } from "../../../types";

import {
  generateId,
  getCommission,
  getCostFactor,
  getRandomNumbers,
  getTravelTime,
  initiateFlwPayment,
  reject,
  sendError,
  validateObjectId,
  verifyFlwPayment,
} from "../../../library";
import { MAX_DEFAULT_COUNT } from "../../../config";

import { IShipment } from "../database";
import { Transaction } from "../../../models/transactions";
import { PaymentInitializationPayload } from "types/utils";

export class ShipmentController {
  private service: ShipmentService;

  constructor() {
    this.service = shipmentService;
  }

  /**
   * Creates a new shipment
   * @route {POST} /api/v1/shipment
   * @access protected
   */
  public createShipment = async (req: CustomRequest, res: Response) => {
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
    } = await getTravelTime(origin, destination);

    let shipment_cost = getCostFactor(valueInMinutes);

    if (user.subscription && user.subscription.active) {
      shipment_cost = getCostFactor(
        valueInMinutes,
        +user.subscription.discount
      );
    }

    // Check if the delivery type is "express" and add 500 Naira to the shipment cost
    if (req.body.deliveryType === "express") {
      shipment_cost += 500;
    }

    // update shipment's intrinsic properties
    const data: Partial<IShipment> = {
      ...req.body,
      createdBy: user._id,
      tracking_number: getRandomNumbers(10).code.toString(),
      shipment_cost,
      commission: getCommission(shipment_cost),
    };

    const shipment = await this.service.addShipment(data);

    return res.status(status.CREATED).json({
      success: true,
      message: "Shipment created successfully",
      data: { shipment },
    });
  };

  /**
   * Updates a single shipment
   * @route {PATCH} /api/v1/shipment/:shipmentId
   * @access protected
   */
  public updateShipment = async (req: CustomRequest, res: Response) => {
    const { userId } = req.user;
    const { shipmentId } = req.params;

    if (!shipmentId) sendError.BadRequestError("Missing shipment id");
    validateObjectId(shipmentId);

    const updated_shipment = await this.service.editShipment({
      data: req.body,
      shipmentId,
      userId,
    });

    return res.status(status.CREATED).json({
      success: true,
      message: "Shipment updated successfully",
      data: { shipment: updated_shipment },
    });
  };

  /**
   * Fetches a single shipment by its id
   * @route {GET} /api/v1/shipment/:shipmentId
   * @access protected
   */
  public getSingleShipment = async (req: CustomRequest, res: Response) => {
    const { userId } = req.user;
    const { shipmentId } = req.params;
    const query = req.query;

    if (!shipmentId) sendError.BadRequestError("Missing shipment id");
    validateObjectId(shipmentId);

    const shipment = await this.service.findShipment({
      shipmentId,
      userId,
      query,
    });

    return res.status(status.OK).json({
      success: true,
      data: { shipment },
    });
  };

  /**
   * deletes a shipment
   * @route {DELETE} /api/v1/shipment/:shipmentId
   * @access protected
   */
  public deleteShipment = async (req: CustomRequest, res: Response) => {
    const { userId } = req.user;
    const { shipmentId } = req.params;

    if (!shipmentId) sendError.BadRequestError("Missing shipment id");
    validateObjectId(shipmentId);

    await this.service.deleteShipment({
      shipmentId,
      userId,
    });

    return res.status(status.OK).json({
      success: true,
      message: "Shipment deleted successfully",
    });
  };

  /**
   * Fetches all shipment
   * @route {GET} /api/v1/shipment
   * @access protected
   */
  public getAllShipment = async (req: CustomRequest, res: Response) => {
    const { userId } = req.user;
    const query = req.query;

    const { shipments, totalDocsInDB } = await this.service.findAllShipment(
      userId,
      query
    );

    return res.status(status.OK).json({
      success: true,
      data: {
        totalDocsInDB,
        nbHits: shipments.length,
        all_shipment: shipments,
      },
    });
  };

  public reviewShipment = async (req: CustomRequest, res: Response) => {
    const { shipmentId } = req.params;
    const { userId } = req.user;

    if (!shipmentId) sendError.BadRequestError("Missing shipment id");
    validateObjectId(shipmentId);

    const foundShipment = await this.service.findShipment({
      shipmentId,
      userId,
    });

    if (!foundShipment) sendError.notfoundError("That shipment was not found");

    if (foundShipment.status !== "delivered")
      sendError.BadRequestError(
        "Sorry, you can only review a completed shipment. Try again later."
      );

    const data = {
      reviewedBy: userId,
      shipmentId,
      ...req.body,
      riderId: foundShipment.rider,
    };

    const review = await this.service.reviewService.addReview(data);

    foundShipment.reviewed = true;
    await foundShipment.save();

    return res.status(status.OK).json({
      success: true,
      message: "Review submission was successful",
      data: { review },
    });
  };

  /**
   * Handles request to cancel a shipment and also cancellation reasons
   * @route {POST} /api/v1/shipment/:shipmentId/cancel
   * @access protected
   */
  public cancelShipment = async (req: CustomRequest, res: Response) => {
    const { userId } = req.user;
    const { shipmentId } = req.params;

    if (!shipmentId) sendError.BadRequestError("Missing shipment id");
    validateObjectId(shipmentId);

    const { shipment, rider, user, ridersCompany } =
      await this.service.findActiveShipment({
        shipmentId,
        userId,
      });

    console.log("shipment :>> ", shipment);
    console.log("ridersCompany :>> ", ridersCompany);
    console.log("rider :>> ", rider);

    if (shipment.status === "cancelled")
      sendError.duplicateRequestError("This shipment is already cancelled");

    if (shipment.status === "delivered")
      sendError.BadRequestError("This shipment cannot be cancelled.");

    if (shipment.status === "ongoing" && shipment.rider) {
      const riderCoordinates = `${rider.address.latitude},${rider.address.longitude}`;
      const dropoffCoordinates = `${shipment.dropoff_location.latitude},${shipment.dropoff_location.longitude}`;

      const {
        distance: { distanceInMeters },
      } = await getTravelTime(dropoffCoordinates, riderCoordinates);

      // const now = Date.now();
      // const timeRange =
      //   shipment.estimatedDeliveryTime.getTime() + 5 * 60 * 1000;

      if (distanceInMeters <= 200) {
        // If this condition is met, it means that the rider is within 200 meters or 0.2 kilometers of the shipment dropoff zone. This most likely means that the rider has delivered the package but wants to cheat the system by convincing the user to cancel the shipment.
        if (
          rider.status !== "suspended" &&
          rider.defaultCount < MAX_DEFAULT_COUNT
        ) {
          rider.defaultCount += 1;

          const now = new Date(Date.now());

          if (rider.defaultCount === 3) {
            rider.status = "suspended";
            rider.suspendedAt = now;
            // After suspension, a rider's account gets reactivated in exactly 1 week by default
            rider.unsuspendAt = addWeeks(now, 1);
          }

          await rider.save();

          if (
            rider.defaultCount === MAX_DEFAULT_COUNT &&
            rider.status === "suspended"
          ) {
            // Next:  Send them a suspension email telling them that their account has been found to violate the company's terms of service and community guideline and therefore suspended for 2 weeks.
            // Also send the associated company a copy of the mail informing them of the suspension of one of their riders
          }
        }
      } else {
        // If shipment status is "ongoing", it means the rider is in possession of the package and it's almost uncommon for a user to forego their property. So user will most likely let the shipment to get delivered. But in case they go ahead to cancel their shipment, and this happens up to 3 times, they get suspended.

        if (
          user.status !== "suspended" &&
          user.defaultCount < MAX_DEFAULT_COUNT
        ) {
          user.defaultCount = user.defaultCount + 1;

          const now = new Date(Date.now());

          if (user.defaultCount === 3) {
            user.status = "suspended";
            user.suspendedAt = now;
            // After suspension, a user's account gets reactivated in exactly 1 week by default
            user.unsuspendAt = addWeeks(now, 1);
          }

          await user.save();

          if (
            user.defaultCount === MAX_DEFAULT_COUNT &&
            user.status === "suspended"
          ) {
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

    await shipment.save({ validateBeforeSave: false });
    await this.service.addReasons({ ...req.body, shipmentId });

    return res.status(status.OK).json({
      success: true,
      message: "Your shipment has been cancelled",
      data: { shipment },
    });
  };

  /**
   * Handles request to resume a shipment after it was previously cancelled
   * @route {GET} /api/v1/shipment/:shipmentId/resume
   * @access protected
   */
  public resumeShipment = async (req: CustomRequest, res: Response) => {
    const { userId } = req.user;
    const { shipmentId } = req.params;

    if (!shipmentId) sendError.BadRequestError("Missing shipment id");
    validateObjectId(shipmentId);

    const shipment = await this.service.findShipment({ shipmentId, userId });

    if (!shipment) sendError.notfoundError("That shipment was not found");

    if (shipment.status !== "cancelled" && shipment.status !== "delivered")
      sendError.BadRequestError(
        "This shipment is active. Only cancelled shipments can be resumed."
      );

    shipment.status = "pending";
    shipment.cancelledAt = null;
    shipment.rider = null;

    await shipment.save({ validateBeforeSave: false });

    return res.status(status.OK).json({
      success: true,
      message: "Your shipment is now pending.",
      data: { shipment },
    });
  };
}

/** Class containing all shipment routes handlers */
export const controller = new ShipmentController();
