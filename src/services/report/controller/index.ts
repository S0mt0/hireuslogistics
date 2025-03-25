import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import { ReportService, reportService } from "../database/service";

import { CustomRequest } from "../../../types";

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
    const { userId } = req.user;
    const data = { ...req.body, reportedBy: userId };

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
