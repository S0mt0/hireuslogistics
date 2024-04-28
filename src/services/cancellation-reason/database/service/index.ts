import { ObjectId } from "mongoose";

import { ICancellationReason, ICancellationReasonModel } from "../interface";
import { sendError } from "../../../../library";
import { CancellationReason } from "../model";
import { ShipmentService } from "../../../shipment/database/service";

/**
 * CancellationReason Service Class.
 */
export class CancellationReasonService extends ShipmentService {
  public db = "CancellationReason";
  private reasonModel: ICancellationReasonModel;

  constructor() {
    super();
    this.reasonModel = CancellationReason;
  }

  /** Adds a shipment cancellation reason document to the database */
  public async addReason({
    data,
    userID,
  }: {
    data: ICancellationReason;
    userID?: ObjectId;
  }) {
    const shipment = await this.findShipment({
      shipmentId: data.shipment as unknown as string,
      userID,
    });

    if (shipment.status === "cancelled")
      sendError.BadRequestError(
        "This shipment is already cancelled and your reason submitted"
      );

    const reason = await this.reasonModel.create(data);

    // update shipment's intrinsic properties
    shipment.active = false;
    shipment.status = "cancelled";

    await shipment.save();

    return reason;
  }

  // Note: after a shipment has been cancelled and reason submitted, there won't be any need to update the reasons further. This information is simply for analytics purposes.
}

/**
 * Instance of the CancellationReasonService class used to handle cancellationReason-related database queries
 */
export const cancellationReasonService = new CancellationReasonService();
