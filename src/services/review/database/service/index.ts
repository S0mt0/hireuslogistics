import { IReport, IReportModel } from "../../../report/database/interface";
import { sendError } from "../../../../library";
import { Report } from "../../../report/database/model";

/**
 * Report Service Class.
 */
export class ReportService {
  public libName = "Report";
  private reportModel: IReportModel;

  constructor() {
    this.reportModel = Report;
  }

  public async addReport(data: IReport) {
    const reportExists = await this.reportModel.findOne(data);

    if (reportExists)
      sendError.BadRequestError(
        "We have already received this exact report from you. We will look into it shortly."
      );

    const report = this.reportModel.create(data);

    return report;
  }
}

/**
 * Instance of the ReportService class used to handle report-related database queries
 */
export const reportService = new ReportService();
