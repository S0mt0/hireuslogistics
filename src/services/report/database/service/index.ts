import { IReport, IReportModel } from "../interface";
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

  public async addReport(data: IReport) {
    const reportExists = await this.reportModel.findOne(data);

    if (reportExists) sendError.BadRequestError("Duplicate report");

    const report = this.reportModel.create(data);

    return report;
  }

  public async editReport({
    reportId,
    data,
  }: {
    reportId: string;
    data: Partial<IReport>;
  }) {
    const report = await this.reportModel.findByIdAndUpdate(reportId, data, {
      new: true,
      runValidators: true,
    });

    return report;
  }
}

/**
 * Instance of the ReportService class used to handle report-related database queries
 */
export const reportService = new ReportService();
