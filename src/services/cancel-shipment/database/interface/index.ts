import { Document, HydratedDocument, Model, ObjectId } from "mongoose";

export type CancellationReasons =
  | "long waiting time"
  | "long pickup time"
  | "receiver is not available"
  | "rider was rude"
  | "poor communication with rider"
  | "shipment was no longer necessary"
  | "others";

export interface ICancellationReason {
  reason: CancellationReasons;
  other_reasons: string;
  shipmentId: ObjectId;
}

export interface ICancellationReasonModel extends Model<ICancellationReason> {
  /** Finds cancellation reasons by the `reason` property */
  findByReason(
    reason: Omit<CancellationReasons, "others">
  ): Promise<HydratedDocument<ICancellationReason>>[];
}

export interface CancellationReasonDoc
  extends Document<{}, {}, ICancellationReason> {}
