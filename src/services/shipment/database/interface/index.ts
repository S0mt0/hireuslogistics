import { HydratedDocument, Model, ObjectId, Document } from "mongoose";

import { IAddress, Package } from "../../../../types";

type Person = {
  name: string;
  phone: string;
  email?: string;
};

export type Payment = {
  payer: "sender" | "receiver";
  method: "cash" | "bank transfer";
};

interface ShipmentMetadata {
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

  success: boolean;
  reviewed: boolean;
  price: number;
  currency: "Naira" | "NGN" | "NAIRA";
  active: boolean;
  rider: ObjectId;
  pickup_location: Omit<IAddress, "id">;
  dropoff_location: Omit<IAddress, "id">;
  metadata: ShipmentMetadata;
  terms_of_service: boolean;
}

export interface IShipmentModel extends Model<IShipment> {
  /**
   * Finds all shipment document by the 'createdBy' property, but does not return the shipment with the events field populated
   */
  findByOwner(createdBy: string): Promise<HydratedDocument<IShipment>>[];
}

export interface ShipmentDoc extends Document<{}, {}, IShipment> {}
