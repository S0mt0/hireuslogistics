import { Document, HydratedDocument, Model, ObjectId } from "mongoose";

export interface IReport {
  message: string;
  reportedBy: ObjectId | string;
  reportee: ObjectId | string;
}

export interface IReportModel extends Model<IReport> {
  /** finds a report by the reporter */
  findByReporter(
    reportedBy: string | ObjectId
  ): Promise<HydratedDocument<IReport>>;

  /** finds a report by the reportee */
  findByReportee(
    reportee: string | ObjectId
  ): Promise<HydratedDocument<IReport>>;
}

export interface ReportDoc extends Document<{}, {}, IReport> {}
