import { Document, HydratedDocument, Model, ObjectId } from "mongoose";

export type CancellationReason =
  | "long waiting time"
  | "long pickup time"
  | "receiver is not available"
  | "rider was rude"
  | "poor communication with rider"
  | "shipment was no longer necessary"
  | "others";

export interface ICancellationReason {
  reason: CancellationReason;
  other_reasons: string;
  shipment: ObjectId | string;
}

export interface ICancellationReasonModel extends Model<ICancellationReason> {
  /** Finds a cancellation reason by the `reason` property */
  findByReason(
    reason: Omit<CancellationReason, "others">
  ): Promise<HydratedDocument<ICancellationReason>>;
}

export interface CancellationReasonDoc
  extends Document<{}, {}, ICancellationReason> {}
