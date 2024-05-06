import { sendError } from "../../../../library";
import { IPersonalModel } from "../interface";
import { PersonalAccount } from "../model";

/**
 * Personal Account service class.
 */
export class PersonalAccService {
  public db = "Personal";

  private personalAccModel: IPersonalModel;

  constructor() {
    this.personalAccModel = PersonalAccount;
  }

  /**
   * Creates and returns a new personal account document
   */
  public async createAccount(data: any) {
    // step 1: check for duplicate account
    const accountExists = await this.personalAccModel.findOne({
      email: data?.email,
    });

    if (accountExists)
      sendError.BadRequestError(
        "An account already exists for that email. Please log in, or try again."
      );

    // step 2: create a new personal account
    const newPersonalAcc = await this.personalAccModel.create(data);

    return newPersonalAcc;
  }

  /** Authenticates user email */
  public async authenticateEmail(data: any) {
    const foundAccount = await this.personalAccModel.findByEmail(data?.email);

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
   * @returns Personal account Document
   */
  public async authenticate({
    email,
    password,
  }: {
    email: string;
    password: string;
  }) {
    const foundAccount = await this.personalAccModel.findByEmail(email);

    if (!foundAccount)
      sendError.unauthenticatedError(`Invalid email or password!`);

    const passwordIsValid = await foundAccount.verifyPassword(password);

    if (!passwordIsValid)
      sendError.unauthenticatedError(`Invalid email or password!`);

    return foundAccount;
  }

  /** Finds a user OR account by their email address */
  public async findByEmail(email: string) {
    const foundAccount = await this.personalAccModel.findByEmail(email);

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
   * @returns Personal account Document
   */
  public resetPassword = async (data: any) => {
    const foundAccount = await this.personalAccModel.findById(data.userId);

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
 * Instance of the PersonalAccService class used to handle direct personal-account-related database queries
 * @instance {PersonalAccService}
 */
export const personalAccService = new PersonalAccService();
