import { IUser } from "services/user/database/interface";

type Individual = Pick<
  IUser,
  "firstName" | "lastName" | "address" | "phone"
> & {
  email?: string;
};

export interface Shipment {
  rider: Individual;
}
