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

  public async createUser(data: IUser) {
    const userExists = await this.userModel.findOne({ email: data.email });

    if (userExists)
      sendError.BadRequestError(
        `User with email ${data.email} already exists, try again.`
      );

    const userDoc = await this.userModel.create(data);
    this.user = userDoc.toJSON();

    return userDoc;
  }
}

/**
 * Instance of the UserService class used to handle user-related database queries
 * @instance {UserService}
 */
export const userService = new UserService();
