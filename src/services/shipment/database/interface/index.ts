import { HydratedDocument, Model, ObjectId } from "mongoose";

type Person = {
  name: string;
  phone: string;
  location: string;
  email?: string;
  landmark?: string;
};

export type Package =
  | "document"
  | "clothing"
  | "grocery"
  | "industrial materials"
  | "gadget"
  | "books"
  | "large items"
  | "food items"
  | "medical supply"
  | "artwork"
  | "personal items"
  | "beauty & cosmetics"
  | "others";

type Payment = {
  payer: "sender" | "receiver";
  method: "cash" | "bank transfer" | "card";
};

export interface IEvent {
  eventId: string;
  timestamp: Date;
  description: string;
  current_location: string;
}

export interface IShipment {
  _id: string;
  sender: Person | string;
  receiver: Person;
  createdBy: ObjectId;
  package_category: Package;
  other_category: string;
  description: string;
  payment: Payment;
  status: "pending" | "ongoing" | "cancelled" | "delivered";
  // the events property is for the purpose of tracking the shipment
  events: IEvent[];
  success: boolean;
  termsOfService: boolean;
}

export interface IShipmentModel extends Model<IShipment> {
  findByCreator(createdBy: string): Promise<HydratedDocument<IShipment>>;
}
