import { CookieOptions, Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import { CustomRequest } from "../../../types";
import {
  Email,
  sendError,
  uploadImageToCloudinary,
  selectivelyUpdateRiderProfile,
  deleteImageFromCloudinary,
} from "./../../../library";
import { envs, timeIn } from "../../../config";

import {
  UserService,
  userService,
  User,
  IUserModel,
} from "../../users/database";
import {
  Agent,
  AgentService,
  IAgentModel,
  agentService,
} from "../../agent/database";
import { Shipment, IShipmentModel } from "../../shipment/database";
import {
  Rider,
  RiderService,
  IRiderModel,
  riderService,
} from "../../rider/database";
import {
  CompanyAccount,
  companyAccService,
  ICompany,
  ICompanyModel,
} from "../../company/database";

export class AdminController {
  public db = "User";
  protected userService: UserService;
  protected userModel: IUserModel;

  protected agentService: AgentService;
  protected agentModel: IAgentModel;

  protected shipmentModel: IShipmentModel;

  protected riderModel: IRiderModel;
  protected riderService: RiderService;

  protected companyModel: ICompanyModel;
  // protected companyService: companyAccService;

  private mail: Email;

  constructor() {
    this.userService = userService;
    this.userModel = User;

    this.agentService = agentService;
    this.agentModel = Agent;

    this.shipmentModel = Shipment;

    this.riderModel = Rider;
    this.riderService = riderService;

    this.companyModel = CompanyAccount;

    this.mail = new Email();
  }

  /**
   * Handles request to create a rider
   * @route {POST} /api/v1/a/:companyId/rider
   * @access protected
   */
  public createRider = async (req: CustomRequest, res: Response) => {
    const foundCompany = await this.companyModel.findOne({
      id: req.params.companyId,
    });

    if (!foundCompany)
      sendError.notfoundError(
        "Sorry, we could not find this company in our database."
      );

    const rider = await this.riderService.createAccount(req.body, foundCompany);

    await this.mail.send({
      to: rider.email,
      subject: "Welcome to HireUs Logistics",
      context: {
        password: rider.plate_number,
        fullName: rider.fullName,
        // `company_name` as a property is accessible because it's been autopopulated from the rider's schema definition
        company: (rider.company as any)?.company_name,
        riderId: rider.rider_id,
        baseUrl: envs.baseUrl,
        email: rider.email,
      },
      template: "rider-onboarding",
    });

    res.setHeader("Authorization", rider.createAccessToken());
    return res.status(status.OK).json({
      success: true,
      message:
        "Email verification successful. Check your inbox for more details.",
      data: { rider },
    });
  };

  /**
   * Handles request to get a rider profile
   * @route {GET} /api/v1/a/r/:riderId/profile
   * @access protected
   */
  public getRiderProfile = async (req: CustomRequest, res: Response) => {
    const rider = await this.riderModel.findOne({ id: req.params.riderId });

    if (!rider)
      sendError.notfoundError(
        "Sorry, we could not find this rider in our database."
      );
    return res.status(status.OK).json({ success: true, data: { rider } });
  };

  /**
   * Handles request to report a rider
   * @route {PATCH} /api/v1/a/r/:riderId/update-password
   * @access protected
   */
  public changePassword = async (req: CustomRequest, res: Response) => {
    const payload = req.body;

    const rider = await this.riderModel.findOne({ id: req.params.riderId });

    if (!rider)
      sendError.notfoundError(
        "Sorry, we could not find this rider in our database."
      );

    const oldPasswordIsValid = await rider.verifyPassword(payload.old_password);

    if (!oldPasswordIsValid)
      sendError.BadRequestError("Current password is incorrect");

    rider.password = payload.new_password;
    await rider.save();

    return res
      .status(status.OK)
      .json({ success: true, message: "Password update successful" });
  };

  /**
   * Handles request to set a rider address
   * @route {PUT} /api/v1/a/r/:riderId/address
   * @access protected
   */
  public setAddress = async (req: CustomRequest, res: Response) => {
    const rider = await this.riderModel.findOne({ id: req.params.riderId });

    if (!rider)
      sendError.notfoundError(
        "Sorry, we could not find this rider in our database."
      );

    rider.address = req.body;
    rider.defaultAddress = false;
    await rider.save();

    return res.status(status.OK).json({
      success: true,
      message: "Your address has been updated",
      data: { rider },
    });
  };

  /**
   * Handles request to update a rider
   * @route {PATCH} /api/v1/a/r/:riderId/profile
   * @access protected
   */
  public updateProfile = async (req: CustomRequest, res: Response) => {
    let payload = req.body;
    const file = req.files;
    const rider = await this.riderModel.findOne({ id: req.params.riderId });

    if (!rider)
      sendError.notfoundError(
        "Sorry, we could not find this rider in our database."
      );
    const oldAvatarUrl = rider.avatarUrl;
    let avatarUrl = rider.avatarUrl;

    if (
      file &&
      file?.avatar &&
      Object.keys(file.avatar).length &&
      Object.values(file.avatar).length
    ) {
      avatarUrl = await uploadImageToCloudinary(file.avatar);

      // Delete rider's old profile avatar after successful profile update and image upload to save cloud storage
      if (avatarUrl !== oldAvatarUrl)
        await deleteImageFromCloudinary(oldAvatarUrl);
    }

    const updated_profile = await selectivelyUpdateRiderProfile(rider, {
      ...payload,
      avatarUrl,
    });

    return res.status(status.OK).json({
      success: true,
      message: "Profile updated successfully",
      data: { rider: updated_profile },
    });
  };

  /**
   * Handles request to delete a rider
   * @route {DELETE} /api/v1/a/r/:riderId
   * @access protected
   */
  public deleteRider = async (req: CustomRequest, res: Response) => {
    const riderId = req.params.riderId;

    // Find rider by riderId
    const rider = await this.riderModel.findOne({ id: riderId });

    if (!rider)
      return sendError.notfoundError(
        "Sorry, we could not find this rider in our database."
      );

    // Delete the rider from the database
    await this.riderModel.findOneAndDelete({ id: riderId });

    // Return success response
    return res
      .status(status.OK)
      .json({ success: true, message: "Rider deleted successfully." });
  };

  public getSummary = async (req: CustomRequest, res: Response) => {
    const totalVendors = await this.userModel
      .find({ account_type: "vendor" })
      .countDocuments();
    // Get counts of riders, vendors, users, and shipments
    const [totalRiders, totalUsers, totalShipments] = await Promise.all([
      this.riderModel.countDocuments(),
      this.userModel.countDocuments(),
      this.shipmentModel.countDocuments(),
    ]);

    return res.status(status.OK).json({
      success: true,
      message: "Admin summary fetched successfully",
      data: {
        totalRiders,
        totalVendors,
        totalUsers,
        totalShipments,
      },
    });
  };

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
}

export const adminController = new AdminController();
