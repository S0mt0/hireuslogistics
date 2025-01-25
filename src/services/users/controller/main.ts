import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import { CustomRequest } from "../../../types";
import {
  deleteImageFromCloudinary,
  selectivelyUpdateUserProfile,
  sendError,
  uploadImageToCloudinary,
  validateObjectId,
} from "./../../../library";

<<<<<<< HEAD
import { AdminController } from "../../admin/index";
=======
import { AdminController } from "./admin";
>>>>>>> origin/main

class UserController extends AdminController {
  constructor() {
    super();
  }

  public getProfile = async (req: CustomRequest, res: Response) => {
    return res
      .status(status.OK)
      .json({ success: true, data: { user: req.session.user } });
  };

  public lookupRider = async (req: CustomRequest, res: Response) => {
    const { riderId } = req.params;
    if (!riderId) sendError.BadRequestError("Missing rider ID");
    validateObjectId(riderId);

<<<<<<< HEAD
    const rider: any = await this.userService.getRider(riderId);
=======
    const rider = await this.service.getRider(riderId);
>>>>>>> origin/main
    return res.status(status.OK).json({ success: true, data: { rider } });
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
    const file = req.files;
    const user = req.session.user;

    const oldAvatarUrl = user.avatarUrl;
    let avatarUrl = user.avatarUrl;

    if (
      file &&
      file?.avatar &&
      Object.keys(file.avatar).length &&
      Object.values(file.avatar).length
    ) {
      avatarUrl = await uploadImageToCloudinary(file.avatar);

      // Delete user's old profile avatar after successful profile update and image upload to save cloud storage
      if (avatarUrl !== oldAvatarUrl)
        await deleteImageFromCloudinary(oldAvatarUrl);
    }

    const updated_profile = await selectivelyUpdateUserProfile(user, {
      ...req.body,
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

    user.addresses.push(payload);
    await user.save();

    return res.status(status.CREATED).json({
      success: true,
      message: "You have successfully added a new address",
      data: { user },
    });
  };

  public updateAddress = async (req: CustomRequest, res: Response) => {
    const user = req.session.user;

    const { addressId } = req.params;
    if (!addressId) return sendError.BadRequestError("Missing address id");

    user.addresses = user.addresses.map((address) =>
      address.addressId === addressId ? { ...address, ...req.body } : address
    );

    await user.save();
    return res.status(status.OK).json({
      success: true,
      message: "Your address has been updated",
      data: { user },
    });
  };

  public removeAddress = async (req: CustomRequest, res: Response) => {
    const user = req.session.user;

    const { addressId } = req.params;
    if (!addressId) return sendError.BadRequestError("Missing address id");

    user.addresses = user.addresses.filter(
      (address) => address.addressId !== addressId
    );

    await user.save();

    return res.status(status.OK).json({
      success: true,
      message: "Your address been deleted",
      data: { user },
    });
  };
}

/** All user routes handlers */
export const controller = new UserController();
