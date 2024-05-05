import { Document, HydratedDocument, Model, ObjectId } from "mongoose";

/** Interface describing te `Report` schema */
export interface IReport {
  /** Message of a report */
  message: string;

  /** User that made the report */
  reportedBy: ObjectId;

  /** Rider who was reported */
  reportee: ObjectId;
}

/** Interface describing the `Report` model and associated custom static methods */
export interface IReportModel extends Model<IReport> {
  /** finds all report by the reporter */
  findAllByReporter(reportedBy: string): Promise<HydratedDocument<IReport>>[];

  /** finds all report by the reportee */
  findAllByReportee(reportee: string): Promise<HydratedDocument<IReport>>[];
}

/** Interface describing te `Report` mongo document */
export interface ReportDoc extends Document<{}, {}, IReport> {}
