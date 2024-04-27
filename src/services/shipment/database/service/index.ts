import { ObjectId } from "mongoose";

import { IShipment, IShipmentModel } from "../interface";
import { allowedShipmentStati, sendError } from "../../../../library";
import { Shipment } from "../model";
import { ShipmentEventPayload } from "../../../../types";
import { EventService } from "../../../../services/shipment/shipment-event/service";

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
    userID,
    query,
  }: {
    shipmentId: string;
    userID?: ObjectId;
    query?: Record<string, any>;
  }) {
    const queryObject: { [key: string]: any } = { _id: shipmentId };

    if (userID) {
      queryObject.createdBy = userID;
    }

    let result = this.shipmentModel.findOne(queryObject);

    if (query?.fields) {
      const fieldsList = query.fields.split(",").join(" ");
      result = result.select(fieldsList) as any;
    }

    const shipment = await result.populate("rider");

    if (!shipment) sendError.notfoundError("That shipment was not found");

    return shipment;
  }

  /** Finds all shipment with support for sorting, filtering, and field selection */
  public async findAllShipment(
    createdBy?: ObjectId,
    query?: Record<string, any>
  ) {
    const { sort, fields, tracking, status, success, active, category } = query;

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

    if (tracking) {
      result = result.where("tracking_number").equals(tracking);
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

    const shipments = await result.populate("rider");

    return shipments;
  }

  /** Updates a shipment */
  public async editShipment({
    data,
    shipmentId,
    userID,
  }: {
    shipmentId: string;
    data: Partial<IShipment>;
    userID?: ObjectId;
  }) {
    const shipment = await this.shipmentModel.findOne({
      _id: shipmentId,
      createdBy: userID,
    });

    if (!shipment) sendError.notfoundError("That shipment was not found.");

    const updated_shipment = await this.shipmentModel.findByIdAndUpdate(
      shipmentId,
      data,
      {
        new: true,
        runValidators: true,
      }
    );

    return updated_shipment;
  }

  /** Creates a new event for a shipment */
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
    userID,
    eventId,
  }: {
    shipmentId: string;
    data: Partial<ShipmentEventPayload>;
    eventId: string;
    userID?: ObjectId;
  }) {
    const shipment = await this.findShipment({ shipmentId, userID });

    if (!shipment) sendError.notfoundError("That shipment was not found.");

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
