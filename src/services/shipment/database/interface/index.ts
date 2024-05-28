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
  acceptedAt: number;
  deliveredAt: number;
  cancelledAt: number;
  arrivesIn: string;
  currency: string;
  reviewed: boolean;
  shipment_cost: number;
  rider: ObjectId;
  pickup_location: Omit<IAddress, "id">;
  dropoff_location: Omit<IAddress, "id">;
  terms_of_service: boolean;
}

export interface IShipmentModel extends Model<IShipment> {
  /**
   * Finds all shipment document by the 'createdBy' property, but does not return the shipment with the events field populated
   */
  findByOwner(createdBy: string): Promise<HydratedDocument<IShipment>>[];
}

export interface ShipmentDoc extends Document<{}, {}, IShipment> {}
