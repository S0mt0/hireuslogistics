import { ObjectId } from "mongoose";

import { IShipment, IShipmentModel } from "../interface";
import { allowedShipmentStati, sendError } from "../../../../library";
import { Shipment } from "../model";
import { EventService } from "../../../../services/shipment/shipment-event/service";
import { IEvent } from "services/shipment/shipment-event/interface";

/**
 * Shipment Service Class.
 */
export class ShipmentService extends EventService {
  public db = "Shipment";
  protected shipmentModel: IShipmentModel;

  constructor() {
    super();
    this.shipmentModel = Shipment;
  }

  /**
   * Creates a new shipment in the database
   * @returns Shipment Document
   */
  public async addShipment(data: Partial<IShipment>) {
    const shipmentExists = await this.shipmentModel.findOne({
      description: data.description,
      package_category: data.package_category,
      price: data.price,
    });

    if (shipmentExists) sendError.BadRequestError(`Duplicate shipment`);

    const shipment = await this.shipmentModel.create(data);

    return shipment;
  }

  /**
   * Finds a shipment in the database
   * @returns Shipment Document
   */
  public async findShipment({
    shipmentId,
    userId,
    query,
  }: {
    shipmentId: string;
    userId?: ObjectId;
    query?: Record<string, any>;
  }) {
    const queryObject: { [key: string]: any } = { _id: shipmentId };

    if (userId) {
      queryObject.createdBy = userId;
    }

    let result = this.shipmentModel.findOne(queryObject);

    if (query?.fields) {
      const fieldsList = query.fields.split(",").join(" ");
      result = result.select(fieldsList) as any;
    }

    const shipment = await result;

    if (!shipment) sendError.notfoundError("That shipment was not found!");

    return shipment;
  }

  /** Finds all shipment with support for sorting, filtering, and field selection */
  public async findAllShipment(
    createdBy?: ObjectId,
    query?: Record<string, any>
  ) {
    const { sort, fields, status, success, active, category } = query;

    let result = this.shipmentModel.find();

    // filtering
    if (createdBy) {
      result = result.where("createdBy").equals(createdBy);
    }

    if (success) {
      result = result.where("success").equals(success === "true");
    }

    if (active) {
      result = result.where("active").equals(active === "true");
    }

    if (category) {
      result = result.where("package_category").equals(category);
    }

    if (status && allowedShipmentStati.includes(status.toLowerCase())) {
      result = result.where("status").equals(status.toLowerCase());
    }

    // sorting
    if (sort) {
      const sortList = sort.split(",").join(" ");
      result = result.sort(sortList);
    } else {
      result = result.sort("createdAt"); // By default, shipments will be sorted by time of creation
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

    result = result.skip(skip).limit(limit); // By default, only the first page of 10 documents will be returned

    const shipments = await result;

    return shipments;
  }

  /** Updates a shipment */
  public async editShipment({
    data,
    shipmentId,
    userId,
  }: {
    shipmentId: string;
    data: Partial<IShipment>;
    userId?: ObjectId;
  }) {
    const updated_shipment = await this.shipmentModel.findOneAndUpdate(
      { _id: shipmentId, createdBy: userId },
      data,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updated_shipment)
      sendError.notfoundError("That shipment was not found");

    return updated_shipment;
  }

  /** Creates a new event for a shipment */
  public async createEvent({
    data,
    shipmentId,
    userId,
  }: {
    shipmentId: string;
    data: IEvent;
    userId?: ObjectId;
  }) {
    const shipment = await this.findShipment({ shipmentId, userId });

    if (!shipment) sendError.notfoundError("That shipment was not found.");

    const event = await this.addEvent(data);

    // push the newly created event into the shipment events array
    const events = shipment.events;
    events.push(event);

    shipment.events = events;
    await shipment.save();

    return event;
  }

  /** Updates a shipment's event */
  public async updateEvent({
    data,
    shipmentId,
    userId,
    eventId,
  }: {
    shipmentId: string;
    data: Partial<IEvent>;
    eventId: string;
    userId?: ObjectId;
  }) {
    const shipment = await this.findShipment({ shipmentId, userId });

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

/** Instance of the ShipmentService class used to handle shipment-related database queries */
export const shipmentService = new ShipmentService();
