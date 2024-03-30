import bcrypt from "bcryptjs";

import { IUser, IUserModel } from "../interface";
import { sendError } from "../../../../library";
import { User } from "../model";
import { UserLogin } from "../../../../types";

/**
 * User Class.
 * @class
 */
export class UserService {
  public libName = "User";

  constructor(private userModel: IUserModel = User) {
    this.userModel = userModel;
  }

  /**
   * @param data Registration data of type `IUser`
   * @returns username, email, email verification code, and Access Token
   */
  public async createUser(data: IUser) {
    const userExists = await this.userModel.findOne({ email: data.email });

    if (userExists)
      sendError.BadRequestError(
        `User with email ${data.email} already exists, try again.`
      );

    const user = await this.userModel.create(data);

    const verificationData = user.createEmailVerificationToken(4);

    return verificationData;
  }

  /**
   * @note Authentication is the process of *verifying* the **identity** of the client making a request to the server. This `function` therefore is for validating the provided `data` against the database.
   * @param data *{ email, password }*
   * @returns User Document and Access Token
   */
  public async authenticate({ email, password }: UserLogin) {
    const foundUser = await this.userModel.findByEmailIncludePassword(email);

    if (!foundUser)
      sendError.unauthenticatedError(`Invalid email or password!`);

    const passwordIsValid = await foundUser.verifyPassword(password);

    if (!passwordIsValid)
      sendError.unauthenticatedError(`Invalid email or password!`);

    const accessToken = foundUser.createAccessToken();

    return { user: foundUser, accessToken };
  }
}

/**
 * Instance of the UserService class used to handle user-related database queries
 * @instance {UserService}
 */
export const userService = new UserService();
