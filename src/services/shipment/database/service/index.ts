import { ObjectId } from "mongoose";

import { IShipmentModel } from "../interface";
import { allowedShipmentStati, sendError } from "../../../../library";
import { Shipment } from "../model";
import { ShipmentEventPayload, NewShipmentPayload } from "../../../../types";
import { EventService } from "../../../../services/shipment/shipment-event/service";

/**
 * Shipment Service Class.
 */
export class ShipmentService extends EventService {
  public libName = "Shipment";
  private shipmentModel: IShipmentModel;

  constructor() {
    super();
    this.shipmentModel = Shipment;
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
        `Shipment '${data.tracking_number}' already exists.`
      );

    const shipment = await this.shipmentModel.create(data);

    return shipment;
  }

  /**
   * Finds a shipment in the database
   * @param data
   * @returns Shipment Document
   */
  public async findShipment({
    shipmentId,
    userID,
    query,
  }: {
    shipmentId: string;
    userID?: ObjectId;
    query?: Record<string, any>;
  }) {
    const { fields } = query;

    const queryObject: { [key: string]: any } = { _id: shipmentId };

    if (userID) {
      queryObject.createdBy = userID;
    }

    let result = this.shipmentModel.findOne(queryObject);

    if (fields) {
      const fieldsList = fields.split(",").join(" ");
      result = result.select(fieldsList) as any;
    }

    const shipment = await result;

    if (!shipment) sendError.notfoundError("That shipment was not found");

    return shipment;
  }

  public async findAllShipment(
    createdBy?: ObjectId,
    query?: Record<string, any>
  ) {
    const { sort, fields, tracking, status, success } = query;

    const queryObject: { [key: string]: any } = {};

    let result = this.shipmentModel.find(queryObject);

    // filtering
    if (createdBy) {
      queryObject.createdBy = createdBy;
    }

    if (success) {
      queryObject.success = success === "true" ? true : false;
    }

    if (tracking && !isNaN(Number(tracking))) {
      queryObject.tracking_number = tracking;
    }

    if (status && allowedShipmentStati.includes(status.toLowerCase())) {
      queryObject.status = status.toLowerCase();
    }

    // sorting
    if (sort) {
      const sortList = sort.split(",").join(" ");
      result = result.sort(sortList);
    } else {
      result = result.sort("createdAt"); // shipments will be sorted by time of creation by default
    }

    // fields selection
    if (fields) {
      const fieldsList = fields.split(",").join(" ");
      result = result.select(fieldsList) as any;
    }

    // pagination
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 10;
    const skip = (page - 1) * limit;

    result = result.skip(skip).limit(limit); // By default, only the first page of 10 documents are returned

    const shipments = await result;

    return shipments;
  }

  public async createEvent({
    data,
    shipmentId,
    userID,
  }: {
    shipmentId: string;
    data: ShipmentEventPayload;
    userID?: ObjectId;
  }) {
    const shipment = await this.findShipment({ shipmentId, userID });

    const event = await this.addEvent(data);

    // push the newly created event into the shipment events array
    const events = shipment.events;
    events.push(event);

    shipment.events = events;
    await shipment.save();

    return event;
  }

  public async updateEvent({
    data,
    shipmentId,
    userID,
    eventId,
  }: {
    shipmentId: string;
    data: Partial<ShipmentEventPayload>;
    eventId: string;
    userID?: ObjectId;
  }) {
    const shipment = await this.findShipment({ shipmentId, userID });

    const events = shipment.events;

    const foundEvent = events.find((event) => event._id.toString() === eventId);

    if (!foundEvent)
      sendError.notfoundError("No such event found for this shipment.");

    const updatedEvent = await this.editEvent({ eventId, data });

    const updated_events = events.filter(
      (event) => event._id.toString() !== updatedEvent._id.toString()
    );

    // push the updated event into the updated_events array
    updated_events.push(updatedEvent);

    shipment.events = updated_events;
    await shipment.save();

    return updatedEvent;
  }
}

/**
 * Instance of the ShipmentService class used to handle shipment-related database queries
 */
export const shipmentService = new ShipmentService();
