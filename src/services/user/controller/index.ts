import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import { userService } from "../database/service";
import { User } from "../database/model";

import { AddressPayload, CustomRequest } from "../../../types";

import {
  Email,
  obscureEmail,
  sendError,
  verifyAuthorization,
} from "../../../library";
import { AuthService } from "../auth";

/**
 * After `request` has gone through validation middleware, a `form` property will have been attached to `request` object which contains all the ***required payload*** needed for further operations by respective controllers
 * @description User Controller Class containing several user route controllers/handlers
 */
export class UserController extends AuthService {
  public async addAddress(req: CustomRequest, res: Response) {
    const { userID } = req.user;
    const payload = req.form as AddressPayload;

    const address = await this.service.createAddress(payload);

    const user = await this.userModel.findById(userID);

    const addresses = user.addresses;
    // push the newly created address into the addresses field
    addresses.push(address);

    user.addresses = addresses;
    await user.save();

    res.status(status.CREATED).json({
      success: true,
      message: "New address added",
      data: { address },
    });
  }
}

/**
 * Instance of the UserController Class
 * @description User routes Handlers Class
 */
export const userController = new UserController();
