import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import { CustomRequest } from "../../../types";
import { sendError } from "./../../../library";

import { envs, timeIn } from "../../../config";
import { AdminController } from "./admin";

class UserController extends AdminController {
  constructor() {
    super();
  }

  public getProfile = async (req: CustomRequest, res: Response) => {
    const { userId } = req.user;
    const user = await this.model.findById(userId);

    if (!user) sendError.unauthorizationError("Unknown user");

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
}

/** All user routes handlers */
export const controller = new UserController();
