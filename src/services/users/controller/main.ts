import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import { Avatar, CustomRequest } from "../../../types";
import {
  deleteImageFromCloudinary,
  sendError,
  uploadImageToCloudinary,
} from "./../../../library";

import { envs, timeIn } from "../../../config";
import { AdminController } from "./admin";
import { IUser } from "../database";

class UserController extends AdminController {
  constructor() {
    super();
  }

  public getProfile = async (req: CustomRequest, res: Response) => {
    const { userId } = req.user;
    const user = await this.service.findByUserId(userId);

    if (!user)
      sendError.notfoundError(
        "Sorry, we could not find that user in our database."
      );
    return res.status(status.OK).json({ success: true, data: { user } });
  };

  public changePassword = async (req: CustomRequest, res: Response) => {
    const { userId } = req.user;
    const payload = req.body;

    await this.service.updatePassword(userId, payload);

    return res
      .status(status.OK)
      .json({ success: true, message: "Password update successful" });
  };

  public updateProfile = async (req: CustomRequest, res: Response) => {
    const { userId } = req.user;
    let payload = req.body.profileData as Partial<IUser>;
    const file = req.body.avatar as Avatar;

    const user = await this.service.findByUserId(userId);

    if (!user)
      sendError.notfoundError(
        "Sorry, we could not find that user in our database."
      );

    let avatar = user.avatar;

    if (file && Object.keys(file)?.length && Object.values(file)?.length) {
      avatar = await uploadImageToCloudinary(file);
    }

    if (payload.phone && payload.phone.length) {
      const oldPhoneNumbers = user.phone;
      const newPhoneNumbers = new Set([...oldPhoneNumbers, ...payload.phone]);
      payload = { ...payload, phone: [...newPhoneNumbers] };
    }

    const updated_profile = await this.service.updateUser(userId, {
      ...payload,
      avatar,
    });

    if (!updated_profile) {
      // If profile fails to update, then delete the recently uploaded image to save cloud storage
      await deleteImageFromCloudinary(avatar);

      sendError.serverError("Something went wrong. Please try again.");
    } else {
      // Delete user's old profile avatar after successful profile update and image upload to save cloud storage
      await deleteImageFromCloudinary(user.avatar);
    }

    return res.status(status.OK).json({
      success: true,
      message: "Profile updated successfully",
      data: { user: updated_profile },
    });
  };
}

/** All user routes handlers */
export const controller = new UserController();
