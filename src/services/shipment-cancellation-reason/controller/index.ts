import { Response, query } from "express";
import { StatusCodes as status } from "http-status-codes";

import {
  CancellationReasonService,
  cancellationReasonService,
} from "../database/service";

import { CustomRequest, NewShipmentPayload } from "../../../types";

import { getRandomNumbers, multiply, sendError } from "../../../library";
import { shipmentCosts } from "../../../config";
import { ICancellationReason } from "../database/interface";

/**
 * After `request` has gone through validation middleware, a `form` property will have been attached to `request` object which contains all the ***required payload*** needed for further operations by respective controllers
 * @description Shipment Controller Class containing several shipment route controllers/handlers
 */
export class CancelReasonController {
  private service: CancellationReasonService;

  constructor() {
    this.service = cancellationReasonService;
  }

  /**
   * New Cancellation reason Controller
   * @route {POST} /api/v1/shipment/:shipmentId/cancel
   * @access protected
   */
  public cancelShipment = async (req: CustomRequest, res: Response) => {
    const { userID } = req.user;
    const { shipmentId } = req.params;

    if (!shipmentId) sendError.BadRequestError("Missing shipment id");

    const data = req.form as ICancellationReason;

    const reason = await this.service.addCancellationReason({
      data,
      userID,
    });

    return res.status(status.OK).json({
      success: true,
      message: "Your shipment has been cancelled",
      data: { reason },
    });
  };
}

/**
 * Instance of the ShipmentController Class
 * @description Shipment routes Handlers
 */
export const cancellationReasonController = new CancelReasonController();
