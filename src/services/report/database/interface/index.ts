import { Document, HydratedDocument, Model, ObjectId } from "mongoose";

export interface IReport {
  message: string;
  reportedBy: ObjectId | string;
  reportee: ObjectId | string;
  marked_as_read: boolean;
}

export interface IReportMethods {
  // report methods go here
}

export interface IReportModel extends Model<IReport, {}, IReportMethods> {
  findByReporter(
    reportedBy: string | ObjectId
  ): Promise<HydratedDocument<IReport, IReportMethods>>;

  findByReportee(
    reportee: string
  ): Promise<HydratedDocument<IReport, IReportMethods>>;
}

export interface ReportDoc extends Document<{}, {}, IReport> {}
