import { CookieOptions, Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import { CustomRequest } from "../../../types";
import { Email, sendError } from "./../../../library";

import { UserService, userService } from "../../users/database";
import { IUserModel } from "../../users/database";
import { User } from "../../users/database/";
import { timeIn } from "../../../config";
import { Agent, AgentService, IAgentModel, agentService } from "../../agent/database";
import { Shipment, IShipmentModel } from "../../shipment/database";
import { Rider, IRider, IRiderModel } from "../../rider/database";


export class AdminController {
  public db = "User";
  protected userService: UserService;
  protected userModel: IUserModel;

  protected agentService: AgentService;
  protected agentModel: IAgentModel;

  protected shipmentModel: IShipmentModel;

  protected riderModel: IRiderModel;


  private mail: Email;

  constructor() {
    this.userService = userService;
    this.userModel = User;

    this.agentService = agentService;
    this.agentModel = Agent;

    this.shipmentModel = Shipment;

    this.riderModel = Rider;

    this.mail = new Email();
  }
 
  public logout = async (req: CustomRequest, res: Response) => {
    const { refresh_token } = req.cookies;

    if (!refresh_token) {
      return res.sendStatus(status.NO_CONTENT);
    }
    // Is refresh_token in db?
    const session = await this.userModel.findOne({ refresh_token });

    if (!session) {
      // If no valid session was found, clear cookies for whatever session is active
      res.clearCookie("refresh_token");
      return res.sendStatus(status.NO_CONTENT);
    }

    session.refresh_token = "";
    await session.save();

    res.clearCookie("refresh_token", {
      secure: true,
      httpOnly: true,
      sameSite: "none",
    });
    return res.sendStatus(status.NO_CONTENT);
  };

  public refreshToken = async (req: CustomRequest, res: Response) => {
    const { refresh_token } = req.cookies;

    if (!refresh_token)
      sendError.unauthorizationError(
        "Hey champ! Your session expired, please login again."
      );

    const session = await this.userModel.findOne({ refresh_token });

    if (!session)
      sendError.unauthorizationError(
        "Hey champ! Your session expired, please login again."
      );

    const accessToken = session.createAccessToken(timeIn.minutes[5]);

    res.setHeader("Authorization", accessToken);
    return res
      .status(status.OK)
      .json({ success: true, data: { user: session } });
  };

  public getSummary = async (req: CustomRequest, res: Response) => {
    // try {
      // Get counts of riders, vendors, users, and shipments
      const [totalRiders, totalUsers, totalShipments] = await Promise.all([
          this.riderModel.countDocuments(),
          // VendorModel.countDocuments(),
          this.userModel.countDocuments(),
          this.shipmentModel.countDocuments(),
        ]);

      return res.status(status.OK).json({
        success: true,
        message: "Admin summary fetched successfully",
        data: {
          totalRiders,
          // totalVendors,
          totalUsers,
          totalShipments,
        },
      });
  //   } catch (error) {
  //     return res.status(status.INTERNAL_SERVER_ERROR).json({
  //       success: false,
  //       message: "An error occurred while fetching the summary",
  //       error: error.message,
  //     });
  //   }
  };

}

export const adminController = new AdminController();
