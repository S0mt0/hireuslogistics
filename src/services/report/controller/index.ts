import { Response, query } from "express";
import { StatusCodes as status } from "http-status-codes";

import { ReportService, reportService } from "../database/service";

import { CustomRequest } from "../../../types";

import { getRandomNumbers, multiply, sendError } from "../../../library";
import { IReport } from "../database/interface";

/**
 * After `request` has gone through validation middleware, a `form` property will have been attached to `request` object which contains all the ***required payload*** needed for further operations by respective controllers
 * @description Report Controller Class containing several report route controllers/handlers
 */
export class ReportController {
  private service: ReportService;

  constructor() {
    this.service = reportService;
  }

  /**
   * New Report Controller
   * @route {POST} /api/v1/reports
   * @access protected
   */
  public addReport = async (req: CustomRequest, res: Response) => {
    const { userID } = req.user;

    const payload = req.form as IReport;

    if (userID !== payload.reportedBy) sendError.unauthorizationError();

    const report = await this.service.addReport(payload);

    return res.status(status.CREATED).json({
      success: true,
      message: "Your report was sent successfully",
      data: { report },
    });
  };

  /**
   * Update a report Controller
   * @route {PATCH} /api/v1/reports/:reportId
   * @access protected
   */
  public updateReport = async (req: CustomRequest, res: Response) => {
    const { userID } = req.user;
    const reportId = req.params?.reportId;
    const data = req.form as IReport;

    if (!reportId) sendError.notfoundError("Missing report id");
    if (userID !== data.reportedBy) sendError.unauthorizationError();

    const updatedReport = await this.service.editReport({
      reportId,
      data,
    });

    return res.status(status.CREATED).json({
      success: true,
      message: "Your report has been updated",
      data: { report: updatedReport },
    });
  };
}

/**
 * Instance of the ReportController Class
 * @description Report routes Handlers
 */
export const reportController = new ReportController();
