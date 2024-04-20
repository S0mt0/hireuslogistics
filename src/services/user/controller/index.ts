import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import { userService } from "../database/service";
import { User } from "../database/model";

import { AddressPayload, CustomRequest } from "../../../types";

import {
  Email,
  obscureEmail,
  sendError,
  verifyAuthorization,
} from "../../../library";
import { AuthService } from "../auth";

/**
 * After `request` has gone through validation middleware, a `form` property will have been attached to `request` object which contains all the ***required payload*** needed for further operations by respective controllers
 * @description User Controller Class containing several user route controllers/handlers
 */
export class UserController extends AuthService {
  /**
   * Adds a new address to the list of a user's addresses
   * @route {POST} /api/v1/user/address
   */
  public addAddress = async (req: CustomRequest, res: Response) => {
    const { userID } = req.user;
    const data = { ...(req.form as AddressPayload), belongsTo: userID };

    const address = await this.service.createAddress(data);

    const user = await this.userModel.findById(userID);

    const addresses = user.addresses;
    // push the newly created address into the addresses field
    addresses.push(address);

    user.addresses = addresses;
    await user.save();

    res.status(status.CREATED).json({
      success: true,
      message: "New address added",
      data: { address },
    });
  };

  /**
   * Updates a user's address
   * @route {PATCH} /api/v1/user/address/{addressId}
   */
  public updateAddress = async (req: CustomRequest, res: Response) => {
    const { userID } = req.user;
    const { addressId } = req.params;
    const data = req.form as Partial<AddressPayload>;

    if (!addressId) sendError.BadRequestError("Missing address Id");

    const user = await this.userModel.findById(userID);

    const addresses = user.addresses;

    const foundAddress = addresses.find(
      (address) => address._id.toString() === addressId
    );

    if (!foundAddress) sendError.notfoundError("That address was not found");

    const updatedAddress = await this.service.editAddress({
      data,
      addressId,
    });

    const updated_addresses = addresses.filter(
      (address) => address._id.toString() !== updatedAddress._id.toString()
    );

    // push the newly updated address into the addresses field
    updated_addresses.push(updatedAddress);

    user.addresses = updated_addresses;
    await user.save();

    res.status(status.OK).json({
      success: true,
      message: "Address updated successfully",
      data: { address: updatedAddress },
    });
  };
}

/**
 * Class containing all user route handlers
 */
export const controller = new UserController();
