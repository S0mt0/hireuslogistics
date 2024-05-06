import { IAdminModel, AdminAccount } from "..";

import { sendError } from "../../../../library";

/**
 * Admin Account service class.
 */
export class AdminAccService {
  public db = "Admin";

  // private adminAccModel: IAdminModel;

  constructor(private adminAccModel = AdminAccount) {
    this.adminAccModel = adminAccModel;
  }

  /** Creates and returns a new admin account document */
  public async createAccount(data: any) {
    // step 1: check for duplicate account
    const accountExists = await this.adminAccModel.findOne({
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
   * @returns Admin account Document
   */
  public async authenticate({
    email,
    password,
  }: {
    email: string;
    password: string;
  }) {
    const foundAccount = await this.adminAccModel.findByEmail(email);

    if (!foundAccount)
      sendError.unauthenticatedError(`Invalid email or password!`);

    const passwordIsValid = await foundAccount.verifyPassword(password);

    if (!passwordIsValid)
      sendError.unauthenticatedError(`Invalid email or password!`);

    return foundAccount;
  }

  /** Finds a user OR account by their email address */
  public async findByEmail(email: string) {
    const foundAccount = await this.adminAccModel.findByEmail(email);

    if (!foundAccount)
      sendError.BadRequestError(
        "Oops! It seems like that email is not registered with us. Try again."
      );

    return foundAccount;
  }

  /** Verifies code for request to reset forgotten password
   * @returns access token
   */
  public async verifyPasswordResetCode(data: any) {
    const foundAccount = await this.findByEmail(data.email);

    if (!foundAccount)
      sendError.unauthorizationError(
        "Oops! It seems like that email is not registered with us. Try again."
      );

    if (+data.password_reset_code !== +data.code)
      sendError.unauthorizationError(
        "Oops! That code was not a match, try again."
      );

    if (Date.now() > data.expiresAt)
      sendError.unauthorizationError("Sorry, that code expired. Try again.");

    return foundAccount.createAccessToken();
  }

  /** Updates user password
   * @returns Admin account Document
   */
  public resetPassword = async (data: any) => {
    const foundAccount = await this.adminAccModel.findById(data.userId);

    if (!foundAccount)
      sendError.unauthorizationError(
        "Sorry, we could not find this user in our database"
      );

    foundAccount.password = data.new_password;
    await foundAccount.save();

    return foundAccount;
  };
}

/**
 * Instance of the AdminAccService class used to handle admin-related database queries
 * @instance {AdminAccService}
 */
export const adminAccService = new AdminAccService();
