import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import { CustomRequest } from "../../../types";

import { sendError } from "../../../library";
import { ICancellationReason } from "../database/interface";
import {
  CancellationReasonService,
  cancellationReasonService,
} from "../database/service";

/**
 * After `request` has gone through validation middleware, all the validated values would be spread into the `req.body` property (hence, no further need to validate data in the controllers) which contains all the ***required payload*** needed for further operations by respective controllers
 * @description Shipment Controller Class containing several shipment route controllers/handlers
 */
export class CancelReasonController {
  private service: CancellationReasonService;

  constructor() {
    this.service = cancellationReasonService;
  }

  /**
   * Handles request to cancel a shipment and also cancellation reasons
   * @route {POST} /api/v1/shipment/:shipmentId/cancel
   * @access protected
   */
  public cancelShipment = async (req: CustomRequest, res: Response) => {
    const { userID } = req.user;
    const { shipmentId } = req.params;

    if (!shipmentId) sendError.BadRequestError("Missing shipment id");

    const reason = await this.service.addReason({
      data: req.body,
      userID,
    });

    return res.status(status.OK).json({
      success: true,
      message: "Your shipment has been cancelled",
      data: { reason },
    });
  };

  /**
   * Handles request to resume a shipment after it was previously cancelled
   * @route {GET} /api/v1/shipment/:shipmentId/resume
   * @access protected
   */
  public resumeShipment = async (req: CustomRequest, res: Response) => {
    const { userID } = req.user;
    const { shipmentId } = req.params;

    if (!shipmentId) sendError.BadRequestError("Missing shipment id");

    const shipment = await this.service.findShipment({ shipmentId });

    if (shipment.createdBy.toString() !== userID.toString())
      sendError.unauthorizationError();

    if (shipment.status !== "cancelled" && shipment.status !== "delivered")
      sendError.BadRequestError("Shipment is already active.");

    shipment.status = "pending";
    shipment.active = true;

    await shipment.save();

    return res.status(status.OK).json({
      success: true,
      message: "Your shipment is active again",
    });
  };
}

/** Class containing all the handlers for cancelling a shipment */
export const controller = new CancelReasonController();
