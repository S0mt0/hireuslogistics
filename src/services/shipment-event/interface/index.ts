import { Model } from "mongoose";
import { ObjectId } from "mongoose";

export interface IEvent {
  _id: string;
  eventId: string;
  timestamp: Date;
  description: string;
  current_location: string;
  eventOf: ObjectId;
}

export interface IEventModel extends Model<IEvent> {}
