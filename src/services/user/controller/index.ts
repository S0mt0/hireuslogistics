import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import { UserService, userService } from "../database/service";
import { IUser, IUserModel } from "../database/interface";
import { User } from "../database/model";

import { CustomRequest, EmailVerify, UserLogin } from "../../../types";
import {
  Email,
  emailVerificationTemplate,
  obscureEmail,
  resetPasswordTemplate,
  sendError,
  verifyJwtToken,
} from "../../../library";

/**
 * After `request` has gone through validation middleware, a `form` property will have been attached to `request` object which contains all the ***required payload*** needed for further operations by respective controllers
 * @description User Controller Class containing several user route controllers/handlers
 */
export class UserController {
  constructor(
    private userModel: IUserModel = User,
    private service: UserService = userService
  ) {
    this.service = service;
    this.userModel = userModel;
  }

  /**
   * User sign-up (registration) Controller
   * @route {POST} /api/v1/auth/sign-up
   * @access public
   */
  public signUp = async (req: CustomRequest, res: Response) => {
    const payload = req.form as IUser;

    const { code, email, token, username } =
      await this.service.createUser(payload);

    const mail = new Email();

    const mailOptions = emailVerificationTemplate(username, code);

    await mail.viaNodemailer({ ...mailOptions, to: email });

    res.setHeader("Authorization", token);

    return res.status(status.CREATED).json({
      success: true,
      message: `Registration successful. Verify your email with the code that was sent to ${obscureEmail(email)}.`,
    });
  };

  /**
   * User Email Verification Controller
   * @route {POST} /api/v1/auth/verify-email
   * @access public
   */
  public verifyEmail = async (req: CustomRequest, res: Response) => {
    const { verification_code } = req.form as EmailVerify;

    const authorization = (req.headers?.authorization ||
      req.headers?.Authorization) as string;

    if (!authorization || !authorization.startsWith("Bearer ")) {
      sendError.unauthorizationError(
        "Request Header requires an 'Authorization' token."
      );
    }

    const authToken = authorization.split(" ")[1];
    const { data, error } = verifyJwtToken(authToken);

    if (error) sendError.unauthorizationError("Invalid authorization token.");

    const { code, email } = data as {
      code: string;
      email: string;
    };

    const foundUser = await this.userModel.findByEmail(email);

    if (!foundUser)
      sendError.notfoundError(
        "Sorry, we could not find this user in our database!"
      );

    if (+verification_code !== +code)
      sendError.unauthorizationError(
        "Oops! That code was not a match, try again."
      );

    foundUser.verified = true;

    await foundUser.save();

    res.setHeader("Authorization", foundUser.createAccessToken());

    return res.status(status.OK).json({
      success: true,
      message: "Your email has been successfully verified.",
      data: { user: foundUser },
    });
  };

  /**
   * User Login Controller
   * @route {POST} /api/v1/auth/login
   * @access public
   */
  public logIn = async (req: CustomRequest, res: Response) => {
    const payload = req.form as UserLogin;

    const { user, accessToken } = await this.service.authenticate(payload);

    if (!user.verified) {
      return res.status(status.UNAUTHORIZED).json({
        success: false,
        message: `Verify your email with the code that was sent to ${obscureEmail(user.email)}.`,
      });
    }

    res.setHeader("Authorization", accessToken);

    return res.status(status.OK).json({
      success: true,
      message: "Login successful",
      data: { user },
    });
  };

  /**
   * Reset-Password-Request Controller
   * @route {POST} /api/v1/auth/forgot-passord
   * @access public
   */
  public resetPasswordRequest = async (req: CustomRequest, res: Response) => {
    const payload = req.form as { email: string };

    const foundUser = await this.userModel.findByEmail(payload.email);

    if (!foundUser) {
      return res.status(status.UNAUTHORIZED).json({
        success: false,
        message:
          "Oops, it seams like that email is not registered with us. Try again.",
      });
    }

    const { code, email, token } = foundUser.createResetPasswordToken();

    const username = `${foundUser.firstName} ${foundUser.lastName}`;

    const mailOptions = resetPasswordTemplate(username, code);

    const mail = new Email();

    await mail.viaNodemailer({ ...mailOptions, to: email });

    res.setHeader("Authorization", token);

    return res.status(status.OK).json({
      success: true,
      message: `A code has been sent to ${obscureEmail(email)}.`,
    });
  };
}

/**
 * Instance of the UserController Class
 * @description User routes Handlers Class
 * @instance {UserController}
 */
export const userController = new UserController();
