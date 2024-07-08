import { Rider } from "../../../../services/rider/database";
import { sendError } from "../../../../library";
import { ICompany, ICompanyModel } from "../interface";
import { CompanyAccount } from "../model";
import { CustomGenericDocument } from "types";

/** Company account service. */
export class CompanyAccService {
  public db = "Company";

  private companyAccModel: ICompanyModel;
  private rider = Rider;

  constructor() {
    this.companyAccModel = CompanyAccount;
  }

  /**
   * Creates a new company document
   * @returns new company account document
   */
  public async createAccount(data: any) {
    // step 1: check for duplicate account
    const companyNameExists = await this.companyAccModel.findByCompanyName(
      data?.company_name
    );

    if (companyNameExists)
      sendError.duplicateRequestError(
        "An account with that company name already exists. Please log in, or try again."
      );

    const companyEmailExists = await this.companyAccModel.findByEmail(
      data?.contact?.email
    );

    if (companyEmailExists)
      sendError.duplicateRequestError(
        "An account already exists for that email. Please log in, or try again."
      );

    // step 2: create a new company account
    const newCompanyAcc = await this.companyAccModel.create(data);

    return newCompanyAcc;
  }

  /** Authenticates user email */
  public async authenticateEmail(data: any) {
    const foundAccount = await this.findByEmail(data?.email);

    if (data?.verification_code.toString() !== data?.code.toString())
      sendError.BadRequestError("Oops! That code was not a match, try again.");

    foundAccount.verified_email = true;
    await foundAccount.save();

    return foundAccount;
  }

  /**
   * @note Authentication is the process of *verifying* the **identity** of the client making a request to the server. This `function` therefore is for validating the provided `data` against the database.
   * @param data *{ email, password }*
   * @returns Company account Document */
  public async authenticate({
    email,
    password,
  }: {
    email: string;
    password: string;
  }) {
    const foundAccount = await this.companyAccModel.findByEmail(email);

    if (!foundAccount)
      sendError.unauthenticatedError(`Invalid email or password!`);

    const passwordIsValid = await foundAccount.verifyPassword(password);

    if (!passwordIsValid)
      sendError.unauthenticatedError(`Invalid email or password!`);

    return foundAccount;
  }

  /** Finds a user OR account by their email address */
  public async findByEmail(email: string) {
    const foundAccount = await this.companyAccModel.findByEmail(email);

    if (!foundAccount)
      sendError.notfoundError(
        "Sorry, we could not find this user in our database."
      );

    return foundAccount;
  }

  /** Verifies code for request to reset forgotten password
   * @returns access token
   */
  public async verifyPasswordResetCode(data: any) {
    const foundAccount = await this.findByEmail(data.email);

    if (data.password_reset_code.toString() !== data.code.toString())
      sendError.BadRequestError("Oops! That code was not a match, try again.");

    if (Date.now() > data.expiresAt)
      sendError.BadRequestError("Sorry, that code expired. Try again.");

    return foundAccount.createAccessToken();
  }

  /** Updates user password
   * @returns Company account Document
   */
  public resetPassword = async (data: any) => {
    const foundAccount = await this.companyAccModel.findById(data.userId);

    if (!foundAccount)
      sendError.notfoundError(
        "Sorry, we could not find this user in our database"
      );

    foundAccount.password = data.new_password;
    await foundAccount.save();

    return foundAccount;
  };

  /** Updates user password
   * @returns User Document
   */
  public updatePassword = async (userId: string, data: any) => {
    const foundUser = await this.companyAccModel.findById(userId);

    if (!foundUser) sendError.unauthorizationError();

    const oldPasswordIsValid = await foundUser.verifyPassword(
      data.old_password
    );

    if (!oldPasswordIsValid)
      sendError.unauthorizationError("Current password is incorrect");

    foundUser.password = data.new_password;
    await foundUser.save();

    return foundUser;
  };

  public async getRider(riderId: string) {
    const rider = await this.rider.findById(riderId);
    // .select(
    //   "first_name last_name email phone avatarUrl bio bike_brand plate_number presence gender -_id -company"
    // );

    if (!rider)
      sendError.notfoundError("We did not find that rider in our records.");

    return rider;
  }

  public async getRiders({
    company,
    query,
  }: {
    company: CustomGenericDocument<ICompany>;
    query?: Record<string, any>;
  }) {
    const { sort, fields, status } = query;

    if (query?.page < 1 || query?.limit < 1)
      sendError.BadRequestError(
        "'limit' or 'page' query params must be positive numbers"
      );

    const queryObject = {
      company: company._id,
      company_id: company.company_id,
    };

    let result = this.rider.find(queryObject);

    // filtering
    if (status) {
      result = result.where("status").equals(status);
    }

    // sorting
    if (sort) {
      const sortList = sort.split(",").join(" ");
      result = result.sort(sortList);
    } else {
      result = result.sort("createdAt"); // By default, riders will be sorted by time of creation
    }

    // fields selection
    if (fields) {
      const fieldsList = fields.split(",").join(" ");
      result = result.select(fieldsList) as any;
    } else {
      result = result.select(
        "first_name last_name email avatarUrl bike_brand plate_number presence -company"
      ) as any; // By default, riders will not be returned with their company details
    }

    // pagination
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 10;
    const skip = (page - 1) * limit;

    result = result.skip(skip).limit(limit); // By default, only the first page of 10 documents will be returned

    const riders = await result;

    return riders;
  }

  public async updateRiderStatus(riderId: string, suspended: boolean = false) {
    const rider = await this.rider.findById(riderId);

    if (!rider)
      sendError.notfoundError("We did not find that rider in our records.");

    rider.status = suspended === true ? "suspended" : "active";
    await rider.save();

    return rider;
  }
}

/**
 * Service handles direct company-account-related database queries
 * @instance {CompanyAccService}
 */
export const companyAccService = new CompanyAccService();
