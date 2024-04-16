import { IAddressModel } from "../interface";
import { sendError } from "../../../../library";
import { Address } from "../model";
import { AddressPayload } from "../../../../types";

/**
 * Address Service Class.
 */
export class AddressService {
  public libName = "Address";
  private addressModel: IAddressModel;

  constructor() {
    this.addressModel = Address;
  }

  public async createAddress(data: AddressPayload) {
    const addressExists = await this.addressModel.findOne({
      latitude: data.latitude,
      longitude: data.longitude,
    });

    if (addressExists) sendError.BadRequestError("Duplicate address");

    const address = this.addressModel.create(data);

    return address;
  }

  public async editAddress({
    addressId,
    data,
  }: {
    addressId: string;
    data: Partial<AddressPayload>;
  }) {
    const address = await this.addressModel.findByIdAndUpdate(addressId, data, {
      new: true,
      runValidators: true,
    });

    return address;
  }
}

/**
 * Instance of the AddressService class used to handle address-related database queries
 */
export const addressService = new AddressService();
