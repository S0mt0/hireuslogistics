import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import { CustomRequest } from "../../../types";
import { sendError } from "./../../../library";

import { envs, timeIn } from "../../../config";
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
}

/** All company routes handlers */
export const controller = new CompanyController();
