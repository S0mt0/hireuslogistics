import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import { shipmentService } from "../database/service";
import { Shipment } from "../database/model";

import { CustomRequest, ShipmentPayload } from "../../../types";

import { sendError } from "../../../library";

/**
 * After `request` has gone through validation middleware, a `form` property will have been attached to `request` object which contains all the ***required payload*** needed for further operations by respective controllers
 * @description Shipment Controller Class containing several shipment route controllers/handlers
 */
export class ShipmentController {
  constructor(
    private shipmentModel = Shipment,
    private service = shipmentService
  ) {
    this.service = service;
    this.shipmentModel = shipmentModel;
  }

  /**
   * New Shipment Controller
   * @route {POST} /api/v1/shipment
   * @access protected
   */
  public createShipment = async (req: CustomRequest, res: Response) => {
    const { userID } = req.user;

    const payload = req.form as ShipmentPayload;

    const shipment = await this.service.addShipment(payload);

    shipment.createdBy = userID;
    await shipment.save();

    return res.status(status.CREATED).json({
      success: true,
      message: "Shipment created successfully",
      data: { shipment },
    });
  };
}

/**
 * Instance of the ShipmentController Class
 * @description Shipment routes Handlers
 */
export const shipmentController = new ShipmentController();
