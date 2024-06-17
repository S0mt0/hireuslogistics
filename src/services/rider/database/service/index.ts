import { isEmail } from "validator";

import { CompanyAccount, ICompanyModel } from "../../../company/database";
import { sendError } from "../../../../library";
import { IRider, IRiderModel } from "../interface";
import { Rider } from "../model";

import { Report } from "../../../report/database/model";
import { IReportModel } from "../../../report/database/interface";
import { Shipment } from "../../../shipment/database/model";
import { IShipmentModel } from "../../../shipment/database/interface";

/** Rider service class. */
export class RiderService {
  public db = "Rider";

  private riderModel: IRiderModel;
  private companyModel: ICompanyModel;
  private reportModel: IReportModel;
  public shipmentModel: IShipmentModel;

  constructor() {
    this.riderModel = Rider;
    this.companyModel = CompanyAccount;
    this.reportModel = Report;
    this.shipmentModel = Shipment;
  }

  /** Creates and returns a new rider document */
  public async createAccount(data: any, companyId?: string) {
    // step 1: check for duplicate account
    const accountExists = await this.riderModel.findOne({
      email: data?.email,
    });

    if (accountExists)
      sendError.duplicateRequestError(
        "Email already in use. Please log in, or try again."
      );

    const company = await this.companyModel.findById(companyId);

    // step 2: create a new rider
    const rider = await this.riderModel.create({
      ...data,
      company: companyId,
      company_id: company.company_id,
      password: data.plate_number,
    });

    return rider;
  }

  /** Authenticates rider email */
  public async authenticateEmail(data: any) {
    const foundRider = await this.findByEmail(data?.email);

    if (data?.verification_code.toString() !== data?.code.toString())
      sendError.BadRequestError("Oops! That code was not a match, try again.");

    foundRider.verified_email = true;
    await foundRider.save();

    return foundRider;
  }

  /**
   * @note Authentication is the process of *verifying* the **identity** of the client making a request to the server. This `function` therefore is for validating the provided `data` against the database.
   * @param data *{ email, password }*
   * @returns Rider Document */
  public async authenticate({
    login,
    password,
  }: {
    login: string;
    password: string;
  }) {
    let query: Record<string, any> = {};
    let message = "Invalid credentials";

    if (isEmail(login)) {
      query.email = login;
      message = "Invalid email or password";
    } else {
      query.rider_id = login;
      message = "Invalid Rider ID or password";
    }

    const foundRider = await this.riderModel.findOne(query);

    if (!foundRider) sendError.unauthorizationError(message);

    const passwordIsValid = await foundRider.verifyPassword(password);

    if (!passwordIsValid) sendError.unauthorizationError(message);

    return foundRider;
  }

  /** Finds a rider OR account by their email address */
  public async findByEmail(email: string) {
    const foundRider = await this.riderModel.findOne({ email });

    if (!foundRider)
      sendError.notfoundError(
        "Sorry, we could not find this rider in our database."
      );

    return foundRider;
  }

  /** Adds a rider's report */
  public async addReport(data: any) {
    const reportExists = await this.reportModel.findOne(data);
    if (reportExists) sendError.duplicateRequestError();

    return await this.reportModel.create(data);
  }

  /** Finds a rider OR account by their id */
  public async findByRiderId(id: string) {
    return await this.riderModel.findById(id);
  }

  /** Verifies code for request to reset forgotten password
   * @returns access token */
  public async verifyPasswordResetCode(data: any) {
    const foundRider = await this.findByEmail(data.email);

    if (data.password_reset_code.toString() !== data.code.toString())
      sendError.BadRequestError("Oops! That code was not a match, try again.");

    if (Date.now() > data.expiresAt)
      sendError.BadRequestError("Sorry, that code expired. Try again.");

    return foundRider.createAccessToken();
  }

  /** Updates rider password
   * @returns Rider Document
   */
  public resetPassword = async (data: any) => {
    const foundRider = await this.riderModel.findById(data.riderId);

    if (!foundRider)
      sendError.notfoundError(
        "Sorry, we could not find this rider in our database"
      );

    foundRider.password = data.new_password;
    await foundRider.save();

    return foundRider;
  };

  /** Updates rider password
   * @returns Rider Document */
  public updatePassword = async (riderId: string, data: any) => {
    const foundRider = await this.riderModel.findById(riderId);

    if (!foundRider)
      sendError.notfoundError("We could not find that rider in our database");

    const oldPasswordIsValid = await foundRider.verifyPassword(
      data.old_password
    );

    if (!oldPasswordIsValid)
      sendError.BadRequestError("Current password is incorrect");

    foundRider.password = data.new_password;
    await foundRider.save();

    return foundRider;
  };

  /** Updates rider address
   * @returns Rider Document */
  public updateAddress = async (riderId: string, data: any) => {
    const foundRider = await this.riderModel.findById(riderId);

    if (!foundRider)
      sendError.notfoundError("We could not find that rider in our database");

    foundRider.address = data;
    foundRider.defaultAddress = false;

    await foundRider.save();

    return foundRider;
  };

  /** Updates rider profile
   * @returns Rider Document
   */
  public updateRider = async (riderId: string, data: Partial<IRider>) => {
    const updated_rider = await this.riderModel.findByIdAndUpdate(
      riderId,
      data,
      {
        runValidators: true,
        new: true,
      }
    );

    return updated_rider;
  };
}

/**
 * Instance of the RiderService class used to handle rider-related database queries
 * @instance {RiderService}
 */
export const riderService = new RiderService();
