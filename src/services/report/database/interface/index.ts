import { Document, HydratedDocument, Model, ObjectId } from "mongoose";

export interface IReport {
  message: string;
  reportedBy: ObjectId | string;
  reportee: ObjectId | string;
  marked_as_seen: boolean;
}

export interface IReportModel extends Model<IReport> {
  findByReporter(
    reportedBy: string | ObjectId
  ): Promise<HydratedDocument<IReport>>;

  findByReportee(reportee: string): Promise<HydratedDocument<IReport>>;
}

export interface ReportDoc extends Document<{}, {}, IReport> {}
