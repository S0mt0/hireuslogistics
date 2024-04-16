import { HydratedDocument, Model, ObjectId } from "mongoose";

import { EventDoc, IEvent } from "../../shipment-event/interface";
import { Document } from "mongoose";

type Person = {
  name: string;
  phone: string;
  email?: string;
  landmark?: string;
};

type Sender = Person & { sender_address: string };
type Receiver = Person & { receiver_address: string };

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

export type Payment = {
  payer: "sender" | "receiver";
  method: "cash" | "bank transfer" | "card";
};

export interface IShipment {
  tracking_number: string;
  sender: Sender;
  receiver: Receiver;
  createdBy: ObjectId;
  package_category: Package;
  other_category: string;
  description: string;
  payment: Payment;
  status: "pending" | "accepted" | "ongoing" | "cancelled" | "delivered";

  // the 'events' property is for the purpose of tracking the shipment
  events: EventDoc[];
  success: boolean;
  termsOfService: boolean;
}

export interface IShipmentModel extends Model<IShipment> {
  /**
   * Finds a shipment document by the 'createdBy' property, but does not return the shipment with the events field populated
   */
  findByCreator(createdBy: ObjectId): Promise<HydratedDocument<IShipment>>;
}

export interface IShipmentDoc extends Document, IShipment {}
