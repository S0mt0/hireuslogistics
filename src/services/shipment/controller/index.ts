import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import { ShipmentService, shipmentService } from "../database/service";

import { CustomRequest } from "../../../types";

import {
  getCommission,
  getCostFactor,
  getRandomNumbers,
  getTravelTime,
  sendError,
  validateObjectId,
} from "../../../library";
import { IShipment } from "../database";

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
    const { userId } = req.user;

    const originLat = req.body.pickup_location.latitude;
    const originLong = req.body.pickup_location.longitude;

    const destinationLat = req.body.dropoff_location.latitude;
    const destinationLong = req.body.dropoff_location.longitude;

    const origin = `${originLat},${originLong}`;
    const destination = `${destinationLat},${destinationLong}`;

    if (origin == destination)
      sendError.BadRequestError(
        "That shipment covers zero distance. Adjust your location, and try again!"
      );

    const { value } = await getTravelTime(origin, destination);

    const shipment_cost = getCostFactor(value);

    // update shipment's intrinsic properties
    const data: Partial<IShipment> = {
      ...req.body,
      createdBy: userId,
      tracking_number: getRandomNumbers(10).code.toString(),
      shipment_cost,
      pickup_location: {
        ...req.body.pickup_location,
        location: { type: "Point", coordinates: [originLong, originLat] },
      },
      dropoff_location: {
        ...req.body.dropoff_location,
        location: {
          type: "Point",
          coordinates: [destinationLong, destinationLat],
        },
      },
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

    const all_shipment = await this.service.findAllShipment(userId, query);

    return res.status(status.OK).json({
      success: true,
      data: { nbHits: all_shipment.length, all_shipment },
    });
  };

  public reviewShipment = async (req: CustomRequest, res: Response) => {
    const { shipmentId } = req.params;
    const { userId } = req.user;
    const payload = req.body;

    if (!shipmentId) sendError.BadRequestError("Missing shipment id");
    validateObjectId(shipmentId);

    const foundShipment = await this.service.findShipment({
      shipmentId,
      userId,
    });

    if (!foundShipment) sendError.notfoundError("Shipment not found");

    if (foundShipment.status !== "delivered")
      sendError.BadRequestError(
        "Sorry, you can only review a completed shipment. Try again later."
      );

    const data = { reviewedBy: userId, shipmentId, ...payload };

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

    const shipment = await this.service.findShipment({ shipmentId, userId });

    if (shipment.status === "cancelled")
      sendError.duplicateRequestError("This shipment is already cancelled");

    if (shipment.status !== "pending")
      sendError.BadRequestError("You can only cancel a pending shipment");

    // update shipment's intrinsic properties
    shipment.status = "cancelled";
    shipment.rider = null;

    const now = Date.now();
    shipment.cancelledAt = new Date(now);

    await shipment.save();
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

    if (!shipment) sendError.notfoundError("Shipment not found");

    if (shipment.status !== "cancelled" && shipment.status !== "delivered")
      sendError.BadRequestError(
        "This shipment is active. Only cancelled shipments can be resumed."
      );

    shipment.status = "pending";
    shipment.cancelledAt = null;

    await shipment.save({ validateBeforeSave: false });

    return res.status(status.OK).json({
      success: true,
      message: "Your shipment is active again",
      data: { shipment },
    });
  };
}

/** Class containing all shipment routes handlers */
export const controller = new ShipmentController();
