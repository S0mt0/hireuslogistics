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

  /**
   * Creates and returns a new admin account document
   */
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
