import { FilterQuery } from "mongoose";
import { IUser, IUserModel } from "../interface";
import { sendError } from "library";

/**
 * User Class.
 * @class
 */
export class UserService {
  public libName = "User";

  constructor(protected userModel: IUserModel) {
    this.userModel = userModel;
  }

  public async createUser(data: IUser) {
    const userExists = await this.userModel.findOne({ email: data.email });

    if (userExists)
      return sendError.BadRequestError(
        `User with email ${data.email} already exists, try again.`
      );

    const userDoc = await this.userModel.create(data);
    const user = userDoc.toJSON();

    return user;
  }
}
