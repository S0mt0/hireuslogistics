import { Response, query } from "express";
import { StatusCodes as status } from "http-status-codes";

import { ShipmentService, shipmentService } from "../database/service";

import {
  CustomRequest,
  ShipmentEventPayload,
  NewShipmentPayload,
} from "../../../types";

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
   * New Shipment Controller
   * @route {POST} /api/v1/shipment
   * @access protected
   */
  public createShipment = async (req: CustomRequest, res: Response) => {
    const { userID } = req.user;

    const payload = req.form as NewShipmentPayload;

    const shipment = await this.service.addShipment(payload);

    const price = multiply(
      shipmentCosts.COST_PER_KM,
      payload.cost_factor.distance.value
    );

    // update shipment's intrinsic properties
    shipment.createdBy = userID;

    shipment.tracking_number = getRandomNumbers(10).code.toString();

    shipment.price.value = price;
    shipment.payment.price.value = price;

    shipment.active = true;

    await shipment.save();

    return res.status(status.CREATED).json({
      success: true,
      message: "Shipment created successfully",
      data: { shipment },
    });
  };

  /**
   * Update single Shipment Controller
   * @route {PATCH} /api/v1/shipment/:id
   * @access protected
   */
  // public updateSingleShipment = async (req: CustomRequest, res: Response) => {
  //   // const { userID } = req.user;

  //   const payload = req.form as NewShipmentPayload;

  //   // const shipment = await this.service.addShipment(payload);

  //   // shipment.createdBy = userID;
  //   // await shipment.save();

  //   console.log("params: ", req.params);
  //   console.log("query: ", req.query);

  //   return res.status(status.CREATED).json({
  //     success: true,
  //     message: "Shipment created successfully",
  //     // data: { shipment },
  //   });
  // };

  /**
   * get single Shipment Controller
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
   * Get all Shipment Controller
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
   * Add new shipment event Controller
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
   * Update a shipment event Controller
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

/**
 * Instance of the ShipmentController Class
 * @description Shipment routes Handlers
 */
export const shipmentController = new ShipmentController();
