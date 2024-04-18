import { HydratedDocument, Model, ObjectId, Document } from "mongoose";

import { EventDoc } from "../../shipment-event/interface";
import { IAddress } from "../../../../services/user/address/interface";

type Person = {
  name: string;
  phone: string;
  email?: string;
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
  price: { currency: "Naira" | "NGN" | "NAIRA"; value: number };
};

interface CostFactor {
  distance: {
    unit: "km" | "mi" | "kilometer" | "miles";
    value: number;
  };

  duration: {
    hour?: number;
    minute: number;
    second?: number;
  };
}

export interface IShipment {
  tracking_number: string;
  sender: Person;
  receiver: Person;
  createdBy: ObjectId;
  package_category: Package;
  other_category: string;
  description: string;
  payment: Payment;
  status: "pending" | "accepted" | "ongoing" | "cancelled" | "delivered";

  // the 'events' property is for the purpose of tracking the shipment
  events: EventDoc[];
  success: boolean;
  price: { currency: "Naira" | "NGN" | "NAIRA"; value: number };
  active: boolean;
  rider: ObjectId;
  pickup_location: Omit<IAddress, "belongsTo">;
  dropoff_location: Omit<IAddress, "belongsTo">;
  cost_factor: CostFactor;
  termsOfService: boolean;
}

export interface IShipmentModel extends Model<IShipment> {
  /**
   * Finds a shipment document by the 'createdBy' property, but does not return the shipment with the events field populated
   */
  findByCreator(createdBy: ObjectId): Promise<HydratedDocument<IShipment>>;
}

export interface IShipmentDoc extends Document<{}, {}, IShipment> {}
