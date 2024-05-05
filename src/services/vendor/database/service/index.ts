import { IVendorModel, VendorAccount } from "..";

import { sendError } from "../../../../library";

/**
 * Vendor Account service
 */
export class VendorAccService {
  public db = "Vendor";

  private vendorAccModel: IVendorModel;

  constructor() {
    this.vendorAccModel = VendorAccount;
  }

  /**
   * Creates and returns a new vendor account document
   */
  public async createAccount(data: any) {
    // step 1: check for duplicate account
    const accountExists = this.vendorAccModel.findOne({
      email: data?.email,
    });

    if (accountExists)
      sendError.BadRequestError(
        "An account already exists for that email. Please log in, or try again."
      );

    // step 2: create a new vendor account
    const newVendorAcc = await this.vendorAccModel.create(data);

    return newVendorAcc;
  }

  /** Authenticates user email */
  public async authenticateEmail(data: any) {
    const foundAccount = await this.vendorAccModel.findByEmail(data?.email);

    if (!foundAccount)
      sendError.notfoundError(
        "Sorry, we could not find this user in our database."
      );

    if (+data?.verification_code !== +data?.code)
      sendError.unauthorizationError(
        "Oops! That code was not a match, try again."
      );

    foundAccount.verified_email = true;
    await foundAccount.save();

    return foundAccount;
  }

  /**
   * @note Authentication is the process of *verifying* the **identity** of the client making a request to the server. This `function` therefore is for validating the provided `data` against the database.
   * @param data *{ email, password }*
   * @returns Vendor Document and Access Token
   */
  //   public async authenticate({ email, password }: VendorLogin) {
  //     const foundVendor = await this.vendorAccModel.findByEmail(email);

  //     if (!foundVendor)
  //       sendError.unauthenticatedError(`Invalid email or password!`);

  //     const passwordIsValid = await foundVendor.verifyPassword(password);

  //     if (!passwordIsValid)
  //       sendError.unauthenticatedError(`Invalid email or password!`);

  //     const accessToken = foundVendor.createAccessToken();

  //     return { vendor: foundVendor, accessToken };
  //   }
}

/**
 * Service handles vendor-account-related database queries
 * @instance {VendorAccService}
 */
export const vendorAccService = new VendorAccService();
