import { CookieOptions, Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import { CustomRequest } from "../../../types";
import { sendError } from "./../../../library";

import { UserService, userService } from "../database/service";
import { IUserModel } from "../database/interface";
import { User } from "../database/model";
import { envs, timeIn } from "../../../config";

class UserController {
  public db = "User";
  private service: UserService;
  private model: IUserModel;

  constructor() {
    this.service = userService;
    this.model = User;
  }

  public getUser = async (req: CustomRequest, res: Response) => {
    const { userId } = req.user;
    const user = await this.model.findById(userId);

    if (!user) sendError.notfoundError("Unknown User!");

    return res.status(status.OK).json({ success: true, data: { user } });
  };

  public logout = async (req: CustomRequest, res: Response) => {
    const { refresh_token } = req.cookies;

    if (!refresh_token) sendError.BadRequestError(`Failed to logout`);

    const options: CookieOptions = {
      httpOnly: true,
      secure: envs.env === "production" ? true : false,
      sameSite: "none",
    };

    const session = await this.model.findOne({ refresh_token });

    if (!session) {
      // If no valid session was found, clear cookies for whatever session is active
      res.clearCookie("refresh_token", options);
      sendError.BadRequestError(`Failed to logout`);
    }

    session.refresh_token = "";
    await session.save();

    res.clearCookie("refresh_token", options);

    return res.sendStatus(status.NO_CONTENT);
  };

  public refreshToken = async (req: CustomRequest, res: Response) => {
    const { refresh_token } = req.cookies;

    if (!refresh_token)
      sendError.unauthorizationError(
        "Hey champ! Your session expired, please login again."
      );

    const session = await this.model.findOne({ refresh_token });

    if (!session)
      sendError.unauthorizationError(
        "Hey champ! Your session expired, please login again. no user"
      );

    const r_token = session.createAccessToken(timeIn.minutes[5]);

    session.refresh_token = r_token;
    await session.save();

    res.setHeader("Authorization", r_token);
    return res
      .status(status.OK)
      .json({ success: true, data: { user: session } });
  };
}

/** All user routes handlers */
export const controller = new UserController();
