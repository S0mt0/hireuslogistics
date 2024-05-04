import { Document, Model, ObjectId } from "mongoose";

export interface IAddress {
  /** Country located */
  country: string;

  /** State located */
  state: string;

  /** Plain text name or label of address
   * @example "No. 12 Sheik'Handam Avenue, Gwagwalada, Abuja."
   */
  label: string;

  /** Location with coordinates */
  location: { type: string; coordinates: [number, number] };

  /** Latitude */
  latitude: number;

  /** Longitude */
  longitude: number;

  /** Id of owner of address */
  belongsTo: ObjectId;
}

export interface IAddressModel extends Model<IAddress> {}

export interface AddressDoc extends Document<{}, {}, IAddress> {}
