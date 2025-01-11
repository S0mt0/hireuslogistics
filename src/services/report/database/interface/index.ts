import { Document, HydratedDocument, Model, Types } from "mongoose";

/** Interface describing te `Report` schema */
export interface IReport {
  /** Message of a report */
  message: string;

  /** User that made the report */
  reportedBy: Types.ObjectId;

  /** Rider who was reported */
  riderId: Types.ObjectId;
}

/** Interface describing the `Report` model and associated custom static methods */
export interface IReportModel extends Model<IReport> {
  /** finds all report by the rider */
  findAllByRider(rider: string): Promise<HydratedDocument<IReport>>[];
}

/** Interface describing te `Report` mongo document */
export interface ReportDoc extends Document<{}, {}, IReport> {}
