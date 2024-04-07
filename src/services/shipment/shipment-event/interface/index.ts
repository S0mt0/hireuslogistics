import { Model } from "mongoose";
import { ObjectId } from "mongoose";

export interface IEvent {
  _id: string;
  event_id: string;
  timestamp: Date;
  description: string;
  current_location: string;
  eventOf: ObjectId | string;
}

export interface IEventModel extends Model<IEvent> {}
