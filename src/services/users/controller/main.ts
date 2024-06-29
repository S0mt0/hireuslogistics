import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import { CustomRequest, IAddress } from "../../../types";
import {
  deleteImageFromCloudinary,
  generateId,
  selectivelyUpdateUserProfile,
  sendError,
  uploadImageToCloudinary,
} from "./../../../library";

import { AdminController } from "./admin";

class UserController extends AdminController {
  constructor() {
    super();
  }

  public getProfile = async (req: CustomRequest, res: Response) => {
    return res
      .status(status.OK)
      .json({ success: true, data: { user: req.session.user } });
  };

  public changePassword = async (req: CustomRequest, res: Response) => {
    const payload = req.body;
    const user = req.session.user;

    const oldPasswordIsValid = await user.verifyPassword(payload.old_password);

    if (!oldPasswordIsValid)
      sendError.BadRequestError("Current password is incorrect");

    user.password = payload.new_password;
    await user.save();

    return res
      .status(status.OK)
      .json({ success: true, message: "Password update successful" });
  };

  public updateProfile = async (req: CustomRequest, res: Response) => {
    let payload = req.body;
    const file = req.files;
    const user = req.session.user;

    const oldAvatarUrl = user.avatarUrl;
    let avatarUrl = user.avatarUrl;

    if (
      file &&
      file.avatar &&
      Object.keys(file?.avatar)?.length &&
      Object.values(file?.avatar)?.length
    ) {
      avatarUrl = await uploadImageToCloudinary(file.avatar);

      // Delete user's old profile avatar after successful profile update and image upload to save cloud storage
      if (avatarUrl !== oldAvatarUrl)
        await deleteImageFromCloudinary(oldAvatarUrl);
    }

    const updated_profile = await selectivelyUpdateUserProfile(user, {
      ...payload,
      avatarUrl,
    });

    return res.status(status.OK).json({
      success: true,
      message: "Profile updated successfully",
      data: { user: updated_profile },
    });
  };

  public addAddress = async (req: CustomRequest, res: Response) => {
    const payload = req.body;
    const user = req.session.user;

    const addresses = user.addresses;
    const foundAddress = addresses.find(
      (address) =>
        address.address_text === payload?.address_text &&
        address.latitude === payload?.latitude &&
        address.longitude === payload?.longitude
    );

    if (foundAddress)
      sendError.duplicateRequestError(
        "That address already exists, try again."
      );

    const data: IAddress = {
      addressId: generateId(15),
      ...payload,
    };

    user.addresses.push(data);

    await user.save();

    return res.status(status.CREATED).json({
      success: true,
      message: "Your address has been added successfully",
      data: { user },
    });
  };

  public updateAddress = async (req: CustomRequest, res: Response) => {
    const payload = req.body as Partial<IAddress>;
    const user = req.session.user;
    const { addressId: id } = req.params;

    if (!id) return sendError.BadRequestError("Missing address id");

    const userAddresses = user.addresses;
    const addressIndex = userAddresses.findIndex(
      (address) => address.addressId === id
    );

    if (addressIndex === -1)
      return sendError.notfoundError("That address was not found.");

    const foundAddress = userAddresses[addressIndex];

    if (!foundAddress)
      return sendError.notfoundError("That address was not found.");

    const {
      addressId,
      address_text,
      country,
      latitude,
      location,
      longitude,
      state,
    } = foundAddress;

    let updateData: IAddress = {
      addressId,
      address_text,
      country,
      latitude,
      location,
      longitude,
      state,
    };

    if (payload.state) {
      updateData.state = payload.state;
    }

    if (payload.country) {
      updateData.country = payload.country;
    }

    if (payload.address_text) {
      updateData.address_text = payload.address_text;
    }

    if (payload.latitude) {
      updateData.latitude = payload.latitude;
    }

    if (payload.longitude) {
      updateData.longitude = payload.longitude;
    }

    user.addresses[addressIndex] = updateData;

    await user.save();

    return res.status(status.OK).json({
      success: true,
      message: "Your address has been updated successfully",
      data: { user },
    });
  };

  public removeAddress = async (req: CustomRequest, res: Response) => {
    const { addressId } = req.params;
    const user = req.session.user;

    if (!addressId) return sendError.BadRequestError("Missing address id");

    const userAddresses = user.addresses;
    const addressIndex = userAddresses.findIndex(
      (address) => address.addressId === addressId
    );

    if (addressIndex === -1)
      return sendError.notfoundError("That address was not found.");

    // Remove the specific address
    user.addresses.splice(addressIndex, 1);

    await user.save();

    return res.status(status.OK).json({
      success: true,
      message: "Your address has been deleted successfully",
      data: { user },
    });
  };
}

/** All user routes handlers */
export const controller = new UserController();
