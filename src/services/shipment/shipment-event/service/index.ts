import { IEventModel } from "../interface";
import { sendError } from "../../../../library";
import { Event } from "../model";
import { ShipmentEventPayload } from "../../../../types";

/**
 * Event Service Class.
 */
export class EventService {
  public db = "Event";
  private eventModel: IEventModel;

  constructor() {
    this.eventModel = Event;
  }

  /** Adds an event to a shipment */
  public async addEvent(data: ShipmentEventPayload) {
    const eventExists = await this.eventModel.findOne(data);

    if (eventExists) sendError.BadRequestError("Duplicate event");

    const event = this.eventModel.create(data);

    return event;
  }

  /** Updates/edits a shipment's event */
  public async editEvent({
    eventId,
    data,
  }: {
    eventId: string;
    data: Partial<ShipmentEventPayload>;
  }) {
    const event = await this.eventModel.findByIdAndUpdate(eventId, data, {
      new: true,
      runValidators: true,
    });

    return event;
  }
}

/**
 * Instance of the EventService class used to handle event-related database queries
 */
export const eventService = new EventService();
