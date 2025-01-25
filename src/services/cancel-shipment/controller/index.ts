import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import { CustomRequest } from "../../../types";

import { sendError } from "../../../library";
import {
  CancellationReasonService,
  cancellationReasonService,
} from "../database/service";

export class CancelShipmentController {
  private service: CancellationReasonService;

  constructor() {
    this.service = cancellationReasonService;
  }
}

/** Class containing all the handlers for cancelling a shipment */
export const controller = new CancelShipmentController();
