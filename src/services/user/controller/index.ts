import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import { userService } from "../database/service";
import { User } from "../database/model";

import { CustomRequest } from "../../../types";

import {
  Email,
  obscureEmail,
  sendError,
  verifyAuthorization,
} from "../../../library";
import { UserAuthentication } from "../auth";

/**
 * After `request` has gone through validation middleware, a `form` property will have been attached to `request` object which contains all the ***required payload*** needed for further operations by respective controllers
 * @description User Controller Class containing several user route controllers/handlers
 */
export class UserController extends UserAuthentication {
  constructor(
    protected userModel = User,
    protected service = userService
  ) {
    super(userModel, service);
  }
}

/**
 * Instance of the UserController Class
 * @description User routes Handlers Class
 * @instance {UserController}
 */
export const userController = new UserController();
userController;
