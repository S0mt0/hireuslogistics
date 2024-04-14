import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import { ShipmentService, shipmentService } from "../database/service";
import { Shipment } from "../database/model";

import {
  CustomRequest,
  ShipmentEventPayload,
  NewShipmentPayload,
} from "../../../types";

import { sendError } from "../../../library";
import { ObjectId } from "mongoose";

/**
 * After `request` has gone through validation middleware, a `form` property will have been attached to `request` object which contains all the ***required payload*** needed for further operations by respective controllers
 * @description Shipment Controller Class containing several shipment route controllers/handlers
 */
export class ShipmentController {
  private service: ShipmentService;
  private shipmentModel = Shipment;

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

    shipment.createdBy = userID;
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
   * @route {GET} /api/v1/shipment/:id
   * @access protected
   */
  public getSingleShipment = async (req: CustomRequest, res: Response) => {
    const { userID } = req.user;
    const id = req.params?.id;

    if (!id) sendError.notfoundError("Missing shipment id");

    const shipment = await this.service.findShipment(id, userID);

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

    const all_shipment = await this.service.findAllShipment(userID);

    return res.status(status.OK).json({
      success: true,
      data: { all_shipment, nbHits: all_shipment.length },
    });
  };

  /**
   * Add new shipment event Controller
   * @route {POST} /api/v1/shipment/:id/event
   * @access protected
   */
  public addShipmentEvent = async (req: CustomRequest, res: Response) => {
    const { userID } = req.user;
    const shipment_id = req.params?.id;

    if (!shipment_id) sendError.notfoundError("Missing shipment id");

    const payload = req.form as ShipmentEventPayload;

    const { event, shipment } = await this.service.createEvent(
      shipment_id,
      payload,
      userID
    );

    return res.status(status.CREATED).json({
      success: true,
      message: "Event created successfully",
      data: { event, shipment },
    });
  };
}

/**
 * Instance of the ShipmentController Class
 * @description Shipment routes Handlers
 */
export const shipmentController = new ShipmentController();
