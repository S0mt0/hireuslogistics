import { faker } from "@faker-js/faker";

import { CompanyAccount, ICompanyModel } from "../../../company/database";
import { sendError } from "../../../../library";
import { IRider, IRiderModel } from "../interface";
import { Rider } from "../model";

/** Rider service class. */
export class RiderService {
  public db = "Rider";

  private riderModel: IRiderModel;
  private companyModel: ICompanyModel;

  constructor() {
    this.riderModel = Rider;
    this.companyModel = CompanyAccount;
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
      username: faker.internet.displayName({ firstName: data.first_name }),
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
    email,
    password,
  }: {
    email: string;
    password: string;
  }) {
    const foundRider = await this.riderModel.findOne({ email });

    if (!foundRider)
      sendError.unauthorizationError(`Invalid email or password!`);

    const passwordIsValid = await foundRider.verifyPassword(password);

    if (!passwordIsValid)
      sendError.unauthorizationError(`Invalid email or password!`);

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

    if (!foundRider) sendError.unauthorizationError();

    const oldPasswordIsValid = await foundRider.verifyPassword(
      data.old_password
    );

    if (!oldPasswordIsValid)
      sendError.BadRequestError("Current password is incorrect");

    foundRider.password = data.new_password;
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
