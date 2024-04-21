import { Document, Model, ObjectId } from "mongoose";

export interface IEvent {
  timestamp: Date;
  description: string;
  current_location: string;
  belongsTo: ObjectId;
}

export interface IEventModel extends Model<IEvent> {}

export interface EventDoc extends Document<{}, {}, IEvent> {}
