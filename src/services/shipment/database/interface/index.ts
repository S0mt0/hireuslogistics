import { HydratedDocument, Model, Types, Document } from "mongoose";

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
  /** Shipment's tracking number */
  tracking_number: string;

  /** Sender of the shipment */
  sender: Person;

  /** Shipment's recipient */
  receiver: Person;

  /** id of user that created the shipment */
  createdBy: Types.ObjectId;

  /** Shipment package category */
  package_category: Package;

  /** Other categories */
  other_category: string;

  /** Description of shipment */
  description: string;

  /** Shipment payment method */
  payment: Payment;

  /** Shipment status */
  status: "pending" | "accepted" | "ongoing" | "cancelled" | "delivered";

  /** Time at which shipment was accepted by a rider */
  acceptedAt: Date | null;

  /** Time of shipment delivery */
  deliveredAt: Date | null;

  /** Time of shipment cancellation */
  cancelledAt: Date | null;

  /** Estimated time of shipment delivery */
  estimatedDeliveryTime: Date | null;

  /** Estimated delivery duration */
  estimatedDeliveryDuration: string;

  /** Metadata containing travel details in terms of duration */
  travelTimeMetadata: {
    /** Travel time from rider's location to pickup location */
    riderToPickup: {
      text: string;
      /** Value is in seconds */
      value: number;
    };

    /** Travel time from pickup location to dropoff location */
    pickupToDropoff: {
      text: string;
      /** Value is in seconds */
      value: number;
    };

    /** Estimated total travel time from `point A` to `point C` ie from rider's location to dropoff location */
    totalDuration: {
      text: string;
      /** Value is in seconds */
      value: number;
    };
  };

  /** Currency of payment */
  currency: string;

  /** State indicating if the rider responsible for the shipment delivery has been reviewed, or if the shipment delivery process entirely has been reviewed */
  reviewed: boolean;

  /** Cost of shipment */
  shipment_cost: number;

  /** Commission on shipment deliveries */
  commission: number;

  /** Status of paid commision */
  isCommissionPaid: boolean;

  /** Shipment's dispatch rider*/
  rider: Types.ObjectId;

  /** Shipment's pickup location */
  pickup_location: Omit<IAddress, "addressId">;

  /** Shipment's dropoff location */
  dropoff_location: Omit<IAddress, "addressId">;

  /** Agreement to terms of service of shipment */
  terms_of_service: boolean;
<<<<<<< HEAD

  deliveryType: "standard" | "express";
=======
>>>>>>> origin/main
}

export interface IShipmentModel extends Model<IShipment> {
  /** Finds all shipment document by the 'createdBy' property, but does not return the shipment with the events field populated */
  findByCreator(createdBy: string): Promise<HydratedDocument<IShipment>>[];
}

export interface ShipmentDoc extends Document<{}, {}, IShipment> {}
