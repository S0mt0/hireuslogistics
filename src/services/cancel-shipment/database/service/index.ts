import { ICancellationReasonModel } from "../interface";
import { CancellationReason } from "../model";

import { sendError } from "../../../../library";

import { IShipmentModel } from "../../../shipment/database/interface";
import { Shipment } from "../../../shipment/database/model";

/** CancellationReason Service Class. */
export class CancellationReasonService {
  public db = "CancellationReason";
  private reasonModel: ICancellationReasonModel;
  private shipmentModel: IShipmentModel;

  constructor() {
    this.reasonModel = CancellationReason;
    this.shipmentModel = Shipment;
  }

  /** Adds a shipment cancellation reason document to the database */
  public async addReason({ data, userId }: { data: any; userId?: string }) {
    const shipment = await this.shipmentModel.findOne({
      _id: data.shipmentId,
      createdBy: userId,
    });

    if (!shipment) sendError.notfoundError("Shipment not found");

    if (shipment.status === "cancelled")
      sendError.duplicateRequestError(
        "This shipment has already been cancelled"
      );

    const reason = await this.reasonModel.create(data);

    // update shipment's intrinsic properties
    shipment.status = "cancelled";
    shipment.rider = null;
    const now = Date.now();
    shipment.cancelledAt = new Date(now);

    await shipment.save();

    return { reason, shipment };
  }

  // Note: after a shipment has been cancelled and reason submitted, there won't be any need to update the reasons further. This information is simply for analytics purposes.
}

/** Instance of the CancellationReasonService class used to handle cancellationReason-related database queries */
export const cancellationReasonService = new CancellationReasonService();
