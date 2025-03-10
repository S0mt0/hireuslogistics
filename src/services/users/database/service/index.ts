import { accounts } from "../../../../config";
import { sendError } from "../../../../library";
import { IUser } from "../interface";
import { User } from "../model";
import { Rider } from "../../../rider/database/model";

/** User service class. */
export class UserService {
  public db = "User";

  constructor(
    private userModel = User,
    private riderModel = Rider
  ) {}

  /** Creates and returns a new user document */
  public async createAccount(data: any) {
    // step 1: check for duplicate account
    const accountExists = await this.userModel.findOne({
      email: data?.email,
    });

    if (accountExists)
      sendError.duplicateRequestError(
        "Email already in use. Please log in, or try again."
      );

    if (data.account_type === accounts.ADMIN) {
      data = { ...data, roles: ["admin", "user"] };
    }

    // step 2: create a new user
    const newUserAcc = await this.userModel.create(data);

    return newUserAcc;
  }

  /** Authenticates user email */
  public async authenticateEmail(data: any) {
    const foundUser = await this.findByEmail(data?.email);

    if (data?.verification_code.toString() !== data?.code.toString())
      sendError.BadRequestError("Oops! That code was not a match, try again.");

    foundUser.verified_email = true;
    await foundUser.save();

    return foundUser;
  }

  public async getRider(riderId: string) {
    const rider = await this.riderModel
      .findById(riderId)
      .select(
        "first_name last_name email phone avatarUrl bio bike_brand plate_number presence gender -_id -company"
      );

    if (!rider)
      sendError.notfoundError("We did not find that rider in our records.");

    return rider;
  }

  /**
   * @note Authentication is the process of *verifying* the **identity** of the client making a request to the server. This `function` therefore is for validating the provided `data` against the database.
   * @param data *{ email, password }*
   * @returns User Document
   */
  public async authenticate({
    email,
    password,
  }: {
    email: string;
    password: string;
  }) {
    const foundUser = await this.userModel.findOne({ email });

    if (!foundUser)
      sendError.unauthorizationError(`Invalid email or password!`);

    const passwordIsValid = await foundUser.verifyPassword(password);

    if (!passwordIsValid)
      sendError.unauthorizationError(`Invalid email or password!`);

    return foundUser;
  }

  /** Finds a user OR account by their email address */
  public async findByEmail(email: string) {
    const foundUser = await this.userModel.findByEmail(email);

    if (!foundUser)
      sendError.notfoundError(
        "Sorry, we could not find this user in our database."
      );

    return foundUser;
  }

  /** Finds a user OR account by their id */
  public async findByUserId(id: string) {
    return await this.userModel.findById(id);
  }

  /** Verifies code for request to reset forgotten password
   * @returns access token
   */
  public async verifyPasswordResetCode(data: any) {
    const foundUser = await this.findByEmail(data.email);

    if (data.password_reset_code.toString() !== data.code.toString())
      sendError.BadRequestError("Oops! That code was not a match, try again.");

    if (Date.now() > data.expiresAt)
      sendError.BadRequestError("Sorry, that code expired. Try again.");

    return foundUser.createAccessToken();
  }

  /** Updates user password
   * @returns User Document */
  public resetPassword = async (data: any) => {
    const foundUser = await this.userModel.findById(data.userId);

    if (!foundUser)
      sendError.notfoundError(
        "Sorry, we could not find this user in our database"
      );

    foundUser.password = data.new_password;
    await foundUser.save();

    return foundUser;
  };

  /** Updates user password
   * @returns User Document */
  public updatePassword = async (userId: string, data: any) => {
    const foundUser = await this.userModel.findById(userId);

    if (!foundUser)
      sendError.notfoundError("We could not find that user in our database");

    const oldPasswordIsValid = await foundUser.verifyPassword(
      data.old_password
    );

    if (!oldPasswordIsValid)
      sendError.BadRequestError("Current password is incorrect");

    foundUser.password = data.new_password;
    await foundUser.save();

    return foundUser;
  };

  /** Updates user profile
   * @returns User Document
   */
  public updateUser = async (userId: string, data: Partial<IUser>) => {

    
    const updated_user = await this.userModel.findByIdAndUpdate(userId, data, {
      runValidators: true,
      new: true,
    });

    return updated_user;
  };
}

/**
 * Instance of the UserService class used to handle user-related database queries
 * @instance {UserService} */
export const userService = new UserService();
