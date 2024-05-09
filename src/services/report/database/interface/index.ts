import { Document, HydratedDocument, Model, ObjectId } from "mongoose";
import { AccountTypes } from "../../../../types";

/** Interface describing te `Report` schema */
export interface IReport {
  /** Message of a report */
  message: string;

  /** User that made the report */
  reportedBy: { id: string; account_type: AccountTypes };

  /** Rider who was reported */
  reportee: ObjectId;
}

/** Interface describing the `Report` model and associated custom static methods */
export interface IReportModel extends Model<IReport> {
  /** finds all report by the reportee */
  findAllByReportee(reportee: string): Promise<HydratedDocument<IReport>>[];
}

/** Interface describing te `Report` mongo document */
export interface ReportDoc extends Document<{}, {}, IReport> {}
