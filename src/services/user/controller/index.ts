import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import { CustomRequest } from "../../../types";
import { UserService, userService } from "../database/service";
import { IUser } from "../database/interface";

export class UserController {
  constructor(private service: UserService = userService) {
    this.service = service;
  }

  /**
   * User sign-up (registration) Controller
   * @route {POST} /api/v1/auth/sign-up
   * @access public
   */
  public signUp = async (req: CustomRequest, res: Response) => {
    /**
     * After `request` has gone through validation middleware, a `form` property will have been attached to `request` object which contains all the ***required payload*** for user registration, hence the type casting of **req.form** to the `IUser` type.
     * @type {IUser}
     */
    const payload = req.form as IUser;
    const user = await this.service.createUser(payload);

    return res.status(status.CREATED).json({
      success: true,
      message: "Registration successful",
      data: { user },
    });
  };
}

/**
 * Instance of the UserController Class
 * @description User routes Handlers Class
 * @instance {UserController}
 */
export const userController = new UserController();
