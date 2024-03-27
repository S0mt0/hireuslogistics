import bcrypt from "bcryptjs";

import { IUser, IUserModel } from "../interface";
import { sendError } from "../../../../library";
import { User } from "../model";

/**
 * User Class.
 * @class
 */
export class UserService {
  public libName = "User";
  public user: null | IUser = null;

  constructor(private userModel: IUserModel = User) {
    this.userModel = userModel;
  }

  /**
   * @param data Registration data of type `IUser`
   * @returns User Document
   */
  public async createUser(data: IUser) {
    const userExists = await this.userModel.findOne({ email: data.email });

    if (userExists)
      sendError.BadRequestError(
        `User with email ${data.email} already exists, try again.`
      );

    const userDoc = await this.userModel.create(data);
    this.user = userDoc.toObject();

    return this.user;
  }

  /**
   * @note Authentication is the process of *verifying* the **identity** of the client making a request to the server. This `function` therefore is for validating the provided `data` against database.
   * @param data *{ email, password }*
   * @returns User Object and Access Token
   */
  public async authenticate({
    email,
    password,
  }: Pick<IUser, "email" | "password">) {
    const foundUser = await this.userModel.findByEmailIncludePassword(email);

    if (!foundUser)
      sendError.unauthenticatedError(`Invalid email or password!`);

    const passwordIsValid = await foundUser.verifyPassword(password);

    if (!passwordIsValid)
      sendError.unauthenticatedError(`Invalid email or password!`);

    this.user = foundUser.toObject();

    const accessToken = foundUser.createAccessToken();

    return { user: this.user, accessToken };
  }
}

/**
 * Instance of the UserService class used to handle user-related database queries
 * @instance {UserService}
 */
export const userService = new UserService();
