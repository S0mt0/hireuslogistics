import { CookieOptions, Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import { CustomRequest } from "../../../types";
import {
  Email,
  sendError,
  uploadImageToCloudinary,
  deleteImageFromCloudinary,
  selectivelyUpdateCompanyProfile,
} from "./../../../library";
import { envs, timeIn } from "../../../config";

import {
  CompanyAccount,
  CompanyAccService,
  companyAccService,
  ICompany,
  ICompanyModel,
} from "../../company/database";

export class AdminCompanyController {
  public db = "User";
  protected companyModel: ICompanyModel;
  protected companyService: CompanyAccService;

  private mail: Email;

  constructor() {
    this.companyModel = CompanyAccount;
    this.companyService = companyAccService;

    this.mail = new Email();
  }

  /**
   * Handles request to create a company
   * @route {POST} /api/v1/a/company
   * @access protected
   */
  public createCompany = async (req: CustomRequest, res: Response) => {
    const payload = req.body;

    const company = await this.companyService.createAccount(payload);

    await this.mail.send({
      to: company.contact.email,
      subject: "Welcome to HireUs Logistics",
      context: {
        password: company.password,
        fullName: company.company_name,
        email: company.contact.email,
      },
      template: "new_company",
    });

    res.setHeader("Authorization", company.createAccessToken());
    return res.status(status.OK).json({
      success: true,
      message:
        "Email verification successful. Check your inbox for more details.",
      data: { company },
    });
  };

  /**
   * Handles request to get a company profile
   * @route {GET} /api/v1/a/c/:companyId/profile
   * @access protected
   */
  public getCompanyProfile = async (req: CustomRequest, res: Response) => {
    const company = await this.companyModel.findOne({
      id: req.params.companyId,
    });

    if (!company)
      sendError.notfoundError(
        "Sorry, we could not find this company in our database."
      );
    return res.status(status.OK).json({ success: true, data: { company } });
  };

  /**
   * Handles request to report a rider
   * @route {PATCH} /api/v1/a/c/:companyId/update-password
   * @access protected
   */
  public changePassword = async (req: CustomRequest, res: Response) => {
    const payload = req.body;

    const company = await this.companyModel.findOne({ id: req.params.riderId });

    if (!company)
      sendError.notfoundError(
        "Sorry, we could not find this company in our database."
      );

    const oldPasswordIsValid = await company.verifyPassword(
      payload.old_password
    );

    if (!oldPasswordIsValid)
      sendError.BadRequestError("Current password is incorrect");

    company.password = payload.new_password;
    await company.save();

    return res
      .status(status.OK)
      .json({ success: true, message: "Password update successful" });
  };

  /**
   * Handles request to update a rider
   * @route {PATCH} /api/v1/a/c/:companyId/profile
   * @access protected
   */
  public updateProfile = async (req: CustomRequest, res: Response) => {
    let payload = req.body;
    const file = req.files;
    const company = await this.companyModel.findOne({ id: req.params.riderId });

    if (!company)
      sendError.notfoundError(
        "Sorry, we could not find this company in our database."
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

  /**
   * Handles request to delete a company
   * @route {DELETE} /api/v1/a/c/:companyId
   * @access protected
   */
  public deleteCompany = async (req: CustomRequest, res: Response) => {
    const companyId = req.params.companyId;

    // Find company by companyId
    const company = await this.companyModel.findOne({ id: companyId });

    if (!company)
      return sendError.notfoundError(
        "Sorry, we could not find this company in our database."
      );

    // Delete the company from the database
    await this.companyModel.findOneAndDelete({ id: companyId });

    // Return success response
    return res
      .status(status.OK)
      .json({ success: true, message: "Company deleted successfully." });
  };
}

export const adminCompanyController = new AdminCompanyController();
