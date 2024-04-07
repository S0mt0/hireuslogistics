import { IShipmentModel } from "../interface";
import { sendError } from "../../../../library";
import { Shipment } from "../model";
import { ShipmentPayload } from "../../../../types";

/**
 * Shipment Service Class.
 */
export class ShipmentService {
  public libName = "Shipment";

  constructor(private shipmentModel: IShipmentModel = Shipment) {
    this.shipmentModel = shipmentModel;
  }

  /**
   * @param data
   * @returns Shipment Document
   */
  public async addShipment(data: ShipmentPayload) {
    const shipmentExists = await this.shipmentModel.findOne({
      shipment_id: data.shipment_id,
    });

    if (shipmentExists)
      sendError.BadRequestError(
        `Shipment with Id ${data.shipment_id} already exists, try again.`
      );

    const shipment = await this.shipmentModel.create(data);

    return shipment;
  }
}

/**
 * Instance of the ShipmentService class used to handle shipment-related database queries
 */
export const shipmentService = new ShipmentService();
