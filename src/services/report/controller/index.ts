import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import { ReportService, reportService } from "../database/service";

import { CustomRequest } from "../../../types";

import { sendError } from "../../../library";
import { IReport } from "../database/interface";

/**
 * After `request` has gone through validation middleware, all the validated values would be spread into the `req.body` property (hence, no further need to validate data in the controllers) which contains all the ***required payload*** needed for further operations by respective controllers
 * @description Report Controller Class containing several report route controllers/handlers
 */
export class ReportController {
  private service: ReportService;

  constructor() {
    this.service = reportService;
  }

  /**
   * Handles reporting a rider
   * @route {POST} /api/v1/reports
   * @access protected
   */
  public reportRider = async (req: CustomRequest, res: Response) => {
    const { userID } = req.user;
    const data = req.body;

    if (userID !== data.reportedBy) sendError.unauthorizationError();

    const report = await this.service.addReport(data);

    return res.status(status.CREATED).json({
      success: true,
      message: "Thank you for submitting your report to us.",
      data: { report },
    });
  };
}

/** Class containing all report-rider handlers */
export const controller = new ReportController();
