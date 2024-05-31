import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";
import { ObjectId } from "mongoose";

import { ShipmentService, shipmentService } from "../database/service";

import { CustomRequest } from "../../../types";

import {
  getCostFactor,
  getRandomNumbers,
  getTravelTime,
  multiply,
  sendError,
} from "../../../library";
import { shipmentCosts } from "../../../config";

/**
 * After `request` has gone through validation middleware, all the validated values would be spread into the `req.body` property (hence, no further need to validate data in the controllers) which contains all the ***required payload*** needed for further operations by respective controllers
 * @description Shipment Controller Class containing several shipment route controllers/handlers
 */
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
        "That shipment covers zero distance. Adjust your location, or try again!"
      );

    const { text, value } = await getTravelTime(origin, destination);

    const shipment_cost = getCostFactor(value);

    // update shipment's intrinsic properties
    const data = {
      ...req.body,
      createdBy: userId,
      tracking_number: getRandomNumbers(10).code.toString(),
      shipment_cost,
      // arrivesIn: text,
      pickup_location: {
        ...req.body.pickup_location,
        location: { type: "Point", coordinates: [originLat, originLong] },
      },
      dropoff_location: {
        ...req.body.dropoff_location,
        location: {
          type: "Point",
          coordinates: [destinationLat, destinationLong],
        },
      },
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
}

/** Class containing all shipment routes handlers */
export const controller = new ShipmentController();
