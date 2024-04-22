import { Response, query } from "express";
import { StatusCodes as status } from "http-status-codes";

import { ShipmentService, shipmentService } from "../database/service";

import { CustomRequest, ShipmentEventPayload } from "../../../types";

import { getRandomNumbers, multiply, sendError } from "../../../library";
import { shipmentCosts } from "../../../config";

/**
 * After `request` has gone through validation middleware, a `form` property will have been attached to `request` object which contains all the ***required payload*** needed for further operations by respective controllers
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
    const { userID } = req.user;

    const price = multiply(
      shipmentCosts.COST_PER_KM,
      req.form.metadata.distance.value
    );

    // update shipment's intrinsic properties
    const data = {
      ...req.form,
      active: true,
      createdBy: userID,
      tracking_number: getRandomNumbers(10).code.toString(),
      price,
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
    const { userID } = req.user;
    const { shipmentId } = req.params;

    if (!shipmentId) sendError.BadRequestError("Missing shipment id");

    const updated_shipment = await this.service.editShipment({
      data: req.form,
      shipmentId,
      userID,
    });

    return res.status(status.CREATED).json({
      success: true,
      message: "Shipment created successfully",
      data: { shipment: updated_shipment },
    });
  };

  /**
   * Fetches a single shipment by its id
   * @route {GET} /api/v1/shipment/:shipmentId
   * @access protected
   */
  public getSingleShipment = async (req: CustomRequest, res: Response) => {
    const { userID } = req.user;
    const shipmentId = req.params?.shipmentId;
    const query = req.query;

    if (!shipmentId) sendError.notfoundError("Missing shipment id");

    const shipment = await this.service.findShipment({
      shipmentId,
      userID,
      query,
    });

    return res.status(status.OK).json({
      success: true,
      data: { shipment },
    });
  };

  /**
   * Fetches all shipment
   * @route {GET} /api/v1/shipment
   * @access protected
   */
  public getAllShipment = async (req: CustomRequest, res: Response) => {
    const { userID } = req.user;
    const query = req.query;

    const all_shipment = await this.service.findAllShipment(userID, query);

    return res.status(status.OK).json({
      success: true,
      data: { nbHits: all_shipment.length, all_shipment },
    });
  };

  /**
   * Adds new events to a shipment
   * @route {POST} /api/v1/shipment/:id/event
   * @access protected
   */
  public addShipmentEvent = async (req: CustomRequest, res: Response) => {
    const { userID } = req.user;
    const shipmentId = req.params?.shipmentId;

    if (!shipmentId) sendError.notfoundError("Missing shipment id");

    const data = req.form as ShipmentEventPayload;

    const event = await this.service.createEvent({
      shipmentId,
      data,
      userID,
    });

    event.belongsTo = userID;
    await event.save();

    return res.status(status.CREATED).json({
      success: true,
      message: "Event created successfully",
      data: { event },
    });
  };

  /**
   * Updates a shipment's event
   * @route {PATCH} /api/v1/shipment/:id/event/:eventId
   * @access protected
   */
  public updateShipmentEvent = async (req: CustomRequest, res: Response) => {
    const { userID } = req.user;
    const shipmentId = req.params?.shipmentId;
    const eventId = req.params?.eventId;

    if (!shipmentId) sendError.notfoundError("Missing shipment id");
    if (!eventId) sendError.notfoundError("Missing event id");

    const data = req.form as Partial<ShipmentEventPayload>;

    const event = await this.service.updateEvent({
      shipmentId,
      data,
      userID,
      eventId,
    });

    return res.status(status.CREATED).json({
      success: true,
      message: "Event updated successfully",
      data: { event },
    });
  };
}

/** Class containing all shipment routes handlers */
export const controller = new ShipmentController();
