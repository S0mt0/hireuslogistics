import mongoose, { ObjectId } from "mongoose";

import { IShipment, IShipmentModel } from "../interface";
import { sendError } from "../../../../library";
import { Shipment } from "../model";
import { ShipmentEventPayload, NewShipmentPayload } from "../../../../types";
import {
  EventService,
  eventService,
} from "../../../../services/shipment/shipment-event/service";

/**
 * Shipment Service Class.
 */
export class ShipmentService {
  public libName = "Shipment";
  private shipmentModel: IShipmentModel;
  private eventService: EventService;

  constructor() {
    this.shipmentModel = Shipment;
    this.eventService = eventService;
  }

  /**
   * Creates a new shipment in the database
   * @param data
   * @returns Shipment Document
   */
  public async addShipment(data: NewShipmentPayload) {
    const shipmentExists = await this.shipmentModel.findOne({
      tracking_number: data.tracking_number,
    });

    if (shipmentExists)
      sendError.BadRequestError(
        `Shipment with id '${data.tracking_number}' already exists, try again.`
      );

    const shipment = await this.shipmentModel.create(data);

    return shipment;
  }

  /**
   * Finds a shipment in the database
   * @param data
   * @returns Shipment Document
   */
  public async findShipment(id: string, userID?: ObjectId) {
    const shipment = await this.shipmentModel
      .findOne({
        createdBy: userID,
        _id: id,
      })
      .populate({
        path: "events",
        match: { belongsTo: id },
      });

    if (!shipment) sendError.notfoundError("That shipment was not found");

    return shipment;
  }

  public async findAllShipment(createdBy: ObjectId) {
    const shipments = (await this.shipmentModel.find({ createdBy })).map(
      (shipment) =>
        shipment.populate({
          path: "events",
          match: { belongsTo: shipment._id },
        })
    );

    return shipments;
  }

  public async createEvent(
    _shipment: string,
    data: ShipmentEventPayload,
    userID: ObjectId
  ) {
    const shipment = await this.findShipment(_shipment, userID);

    const event = await this.eventService.createEvent(data);
    event.belongsTo = _shipment as unknown as ObjectId;

    await event.save();

    return { event, shipment };
  }
}

/**
 * Instance of the ShipmentService class used to handle shipment-related database queries
 */
export const shipmentService = new ShipmentService();
