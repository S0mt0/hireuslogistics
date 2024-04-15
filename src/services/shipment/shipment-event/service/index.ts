import { IEvent, IEventModel } from "../interface";
import { sendError } from "../../../../library";
import { Event } from "../model";
import { ShipmentEventPayload } from "../../../../types";

/**
 * Event Service Class.
 */
export class EventService {
  public libName = "Event";
  private eventModel: IEventModel;

  constructor() {
    this.eventModel = Event;
  }

  public async createEvent(data: ShipmentEventPayload) {
    const eventExists = this.eventModel.findOne(data);

    if (eventExists) sendError.BadRequestError("Duplicate event");

    const event = this.eventModel.create(data);

    return event;
  }
}

/**
 * Instance of the EventService class used to handle event-related database queries
 */
export const eventService = new EventService();
