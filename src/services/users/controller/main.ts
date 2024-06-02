import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import { Avatar, CustomRequest } from "../../../types";
import {
  deleteImageFromCloudinary,
  selectivelyUpdateProfile,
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
    let payload = req.body as Partial<IUser>;
    const file = req.files;

    console.log("payload :>> ", payload);

    const user = await this.service.findByUserId(userId);

    if (!user)
      sendError.notfoundError(
        "Sorry, we could not find that user in our database."
      );

    const oldAvatarUrl = user.avatarUrl;

    let avatar = user.avatarUrl;

    if (
      Object.keys(file?.avatar)?.length &&
      Object.values(file?.avatar)?.length
    ) {
      avatar = await uploadImageToCloudinary(file.avatar);
    }

    const updated_profile = await selectivelyUpdateProfile(user, {
      ...payload,
      avatarUrl: avatar,
    });

    // Delete user's old profile avatar after successful profile update and image upload to save cloud storage
    await deleteImageFromCloudinary(oldAvatarUrl);

    return res.status(status.OK).json({
      success: true,
      message: "Profile updated successfully",
      data: { user: updated_profile },
    });
  };
}

/** All user routes handlers */
export const controller = new UserController();
