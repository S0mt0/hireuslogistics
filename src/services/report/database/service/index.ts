import { IReportModel } from "../interface";
import { sendError } from "../../../../library";
import { Report } from "../model";

/**
 * Report Service Class.
 */
export class ReportService {
  public libName = "Report";
  private reportModel: IReportModel;

  constructor() {
    this.reportModel = Report;
  }

  public async addReport(data: any) {
    const reportExists = await this.reportModel.findOne(data);

    if (reportExists)
      sendError.duplicateRequestError(
        "We have already received this exact report from you. We will look into it shortly."
      );

    const report = await this.reportModel.create(data);

    return report;
  }
}

/** Instance of the ReportService class used to handle report-related database queries */
export const reportService = new ReportService();
