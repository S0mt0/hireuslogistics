import { CookieOptions, Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import { CustomRequest } from "../../../types";
import { sendError } from "./../../../library";

import { RiderService, riderService } from "../database/service";
import { IRiderModel } from "../database/interface";
import { Rider } from "../database/model";
import { timeIn } from "../../../config";

export class RiderController {
  public db = "Rider";
  protected service: RiderService;
  protected model: IRiderModel;

  constructor() {
    this.service = riderService;
    this.model = Rider;
  }

  public signUp = async (req: CustomRequest, res: Response) => {
    const { userId } = req.user;
    const { refresh_token } = req.cookies;

    if (!refresh_token)
      sendError.unauthorizationError(
        "Hey champ! Your session expired, please login again."
      );

    const session = await this.model.findOne({ refresh_token });

    if (!session)
      sendError.unauthorizationError(
        "Hey champ! Your session expired, please login again."
      );

    const accessToken = session.createAccessToken(timeIn.minutes[5]);

    res.setHeader("Authorization", accessToken);

    return res.status(status.CREATED).json({
      success: true,
      data: { rider: session },
      message: "Booyah! You have just added one new rider!",
    });
  };
}
