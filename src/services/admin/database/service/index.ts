import { IAdminModel, AdminAccount } from "..";

import { sendError } from "../../../../library";

/**
 * Admin Account service class.
 */
export class AdminAccService {
  public db = "Admin";

  private adminAccModel: IAdminModel;

  constructor() {
    this.adminAccModel = AdminAccount;
  }

  /** Creates and returns a new admin account document */
  public async createAccount(data: any) {
    // step 1: check for duplicate account
    const accountExists = this.adminAccModel.findOne({
      email: data?.email,
    });

    if (accountExists)
      sendError.BadRequestError(
        "An account already exists for that email. Please log in, or try again."
      );

    // step 2: create a new admin account
    const newAdminAcc = await this.adminAccModel.create(data);

    return newAdminAcc;
  }

  /** Authenticates user email */
  public async authenticateEmail(data: any) {
    const foundAccount = await this.adminAccModel.findByEmail(data?.email);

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
   * @returns Admin Document and Access Token
   */
  //   public async authenticate({ email, password }: AdminLogin) {
  //     const foundAdmin = await this.adminAccModel.findByEmail(email);

  //     if (!foundAdmin)
  //       sendError.unauthenticatedError(`Invalid email or password!`);

  //     const passwordIsValid = await foundAdmin.verifyPassword(password);

  //     if (!passwordIsValid)
  //       sendError.unauthenticatedError(`Invalid email or password!`);

  //     const accessToken = foundAdmin.createAccessToken();

  //     return { admin: foundAdmin, accessToken };
  //   }
}

/**
 * Instance of the AdminAccService class used to handle admin-related database queries
 * @instance {AdminAccService}
 */
export const adminAccService = new AdminAccService();
