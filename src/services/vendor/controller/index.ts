import { CookieOptions, Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import { CustomRequest } from "../../../types";
import {
  Email,
  sendError,
  uploadImageToCloudinary,
  selectivelyUpdateRiderProfile,
  deleteImageFromCloudinary,
} from "../../../library";
import { envs, timeIn } from "../../../config";

import {
  UserService,
  userService,
  User,
  IUserModel,
} from "../../users/database";



export class VendorController {
  public db = "Vendor";
  protected userService: UserService;
  protected userModel: IUserModel;

  private mail: Email;

  constructor() {
    this.userService = userService;
    this.userModel = User;
  }
  
  /**
   * Handles request to get a rider profile
   * @route {GET} /api/v1/v/:vendorId/profile
   * @access protected
   */
  public getVendor = async (req: CustomRequest, res: Response) => {
    const vendor = await this.userModel.findOne({  account_type: "vendor", _id: req.params.vendorId });

    if (!vendor)
      sendError.notfoundError(
        "Sorry, we could not find this vendor in our database."
      );
    return res.status(status.OK).json({ success: true, data: { vendor } });
  };


  /**
   * Handles request to delete a rider
   * @route {DELETE} /api/v1/v/:vendorId
   * @access protected
   */
  public deleteVendor = async (req: CustomRequest, res: Response) => {
    const vendorId = req.params.vendorId;

    // Find vendor by vendorId
    const rider = await this.userModel.findOne({   account_type: "vendor", _id: vendorId });

    if (!rider)
      return sendError.notfoundError(
        "Sorry, we could not find this vendor in our database."
      );

    // Delete the vendors from the database
    await this.userModel.findOneAndDelete({ id: vendorId });

    // Return success response
    return res
      .status(status.OK)
      .json({ success: true, message: "Vendor deleted successfully." });
  };

  /**
   * Handles request to delete a rider
   * @route {GET} /api/v1/v/vendors
   * @access protected
   */
  public getVendors = async (req: CustomRequest, res: Response) => {
    const vendors = await this.userModel
      .find({ account_type: "vendor" })

    return res.status(status.OK).json({
      success: true,
      message: "Vendors fetch successfully",
      data: {
        vendors,
      }
    } );
  }

}

export const vendorController = new VendorController();
