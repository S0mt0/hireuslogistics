import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import { CustomRequest } from "../../../types";
import {
  deleteImageFromCloudinary,
  selectivelyUpdateCompanyProfile,
  sendError,
  uploadImageToCloudinary,
  validateObjectId,
} from "./../../../library";

import { CompanyAccService, companyAccService } from "../database/service";
import { ICompanyModel } from "../database/interface";
import { CompanyAccount } from "../database/model";

class CompanyController {
  public db = "Company";
  private service: CompanyAccService;
  private model: ICompanyModel;
  constructor() {
    this.model = CompanyAccount;
    this.service = companyAccService;
  }

  public getProfile = async (req: CustomRequest, res: Response) => {
    return res
      .status(status.OK)
      .json({ success: true, data: { company: req.session.company } });
  };

  public changePassword = async (req: CustomRequest, res: Response) => {
    const user = req.session.company;
    const payload = req.body;

    const oldPasswordIsValid = await user.verifyPassword(payload.old_password);

    if (!oldPasswordIsValid)
      sendError.unauthorizationError("Current password is incorrect");

    user.password = payload.new_password;
    await user.save();

    return res
      .status(status.OK)
      .json({ success: true, message: "Password update successful" });
  };

  public updateProfile = async (req: CustomRequest, res: Response) => {
    let payload = req.body;
    const file = req.files;
    const company = req.session.company;

    if (company.status === "suspended")
      sendError.unauthorizationError(
        "Your account has been suspended👊🚫! Please contact the admin."
      );

    const oldLogoUrl = company.logoUrl;
    let logoUrl = company.logoUrl;

    if (
      file &&
      file?.avatar &&
      Object.keys(file.avatar).length &&
      Object.values(file.avatar).length
    ) {
      logoUrl = await uploadImageToCloudinary(file.avatar);

      // Delete company's old profile avatar after successful profile update and image upload to save cloud storage
      if (logoUrl !== oldLogoUrl) await deleteImageFromCloudinary(oldLogoUrl);
    }

    const updated_profile = await selectivelyUpdateCompanyProfile(company, {
      ...payload,
      logoUrl,
    });

    return res.status(status.OK).json({
      success: true,
      message: "Profile updated successfully",
      data: { company: updated_profile },
    });
  };

  public lookupRider = async (req: CustomRequest, res: Response) => {
    const { riderId } = req.params;
    if (!riderId) sendError.BadRequestError("Missing rider ID");
    validateObjectId(riderId);

    const rider = await this.service.getRider(riderId);

    return res.status(status.OK).json({ success: true, data: { rider } });
  };

  public handleRiderStatus = async (req: CustomRequest, res: Response) => {
    const { riderId } = req.params;
    const { suspended } = req.query;

    if (!riderId) sendError.BadRequestError("Missing rider ID");
    validateObjectId(riderId);

    let stat = false;
    if (typeof suspended === "string" && suspended === "true") stat = true;

    if (typeof suspended !== "string" && typeof suspended === "boolean")
      stat = suspended;

    const rider = await this.service.updateRiderStatus(riderId, stat);

    const message =
      rider.status === "suspended"
        ? `Yo, rider "${rider.rider_id}" has just been suspended👊`
        : `Rider "${rider.rider_id}" is active again😊🌻🪴`;

    return res.status(status.OK).json({
      success: true,
      message,
    });
  };

  public getRiders = async (req: CustomRequest, res: Response) => {
    const riders = await this.service.getRiders({
      query: req.query,
      company: req.session.company,
    });
    return res.status(status.OK).json({
      success: true,
      data: { nbHits: riders.length, riders },
    });
  };

  /**
   * Controller to fetch all companies and their registered riders.
   * @param {CustomRequest} req - Express CustomRequest object.
   * @param {import("express").Response} res - Express response object.
   */
  public fetchAllCompaniesWithRiders = async (
    req: CustomRequest,
    res: Response
  ) => {
    const { query } = req;

    const companiesWithRiders =
      await this.service.getAllCompaniesWithRiders(query);

    res.status(status.OK).json({
      success: true,
      message: "Companies and their riders fetched successfully",
      data: companiesWithRiders,
    });
  };

    /**
   * Summary of rider's activites
   * @route {POST} /api/v1/c/:riderId/insight
   * @access protected
   */
    public lookupInsight = async (req: CustomRequest, res: Response) => {
      const riderId = req.params.riderId;
      const company = req.session.company;
      const query = req.query;
  
      const insight = await this.service.lookupRider(company, riderId, query);
  
      return res.status(status.OK).json({
        success: true,
        data: insight,
      });
    };
}
/** All company routes handlers */
export const controller = new CompanyController();
