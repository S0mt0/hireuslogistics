import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import { CustomRequest } from "../../../types";
import { UserService, userService } from "../database/service";
import { IUser } from "../database/interface";

/**
 * After `request` has gone through validation middleware, a `form` property will have been attached to `request` object which contains all the ***required payload*** needed for further operations by respective controllers
 * @description User Controller Class containing several user route controllers/handlers
 */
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
    const payload = req.form as IUser;
    const user = await this.service.createUser(payload);

    return res.status(status.CREATED).json({
      success: true,
      message: "Registration successful",
      data: { user },
    });
  };

  /**
   * User Login Controller
   * @route {POST} /api/v1/auth/login
   * @access public
   */
  public logIn = async (req: CustomRequest, res: Response) => {
    const payload = req.form as Pick<IUser, "email" | "password">;

    const user = await this.service.authenticate(payload);

    const accessToken = user.createAccessToken();
    res.setHeader("Authorization", accessToken);

    return res.status(status.OK).json({
      success: true,
      message: "Login successful",
      data: { user, accessToken },
    });
  };
}

/**
 * Instance of the UserController Class
 * @description User routes Handlers Class
 * @instance {UserController}
 */
export const userController = new UserController();
