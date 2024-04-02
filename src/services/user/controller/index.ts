import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import { UserService, userService } from "../database/service";
import { IUser, IUserModel } from "../database/interface";
import { User } from "../database/model";

import {
  CustomRequest,
  EmailVerify,
  PasswordReset,
  UserLogin,
} from "../../../types";

import {
  Email,
  emailVerificationResendTemplate,
  emailVerificationTemplate,
  newPasswordSuccessTemplate,
  obscureEmail,
  resetPasswordTemplate,
  sendError,
  verifyAuthorization,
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

    const { data, error } = verifyAuthorization(req);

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
      const { code, email, token, username } =
        user.createEmailVerificationToken(4);

      const mail = new Email();

      const mailOptions = emailVerificationResendTemplate(username, code);

      await mail.viaNodemailer({ ...mailOptions, to: email });

      res.setHeader("Authorization", token);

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
          "Oops! It seems like that email is not registered with us. Try again.",
      });
    }

    const { code, email, token } = foundUser.createResetPasswordToken(4);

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

  /**
   * Reset-Password-Request Controller
   * @route {GET} /api/v1/auth/resend-token
   * @access public
   */
  public resendPasswordResetToken = async (
    req: CustomRequest,
    res: Response
  ) => {
    const { data, error } = verifyAuthorization(req);

    const payload = data as { email: string };

    if (error || !payload.email)
      sendError.unauthorizationError("Your session expired, please try again.");

    const foundUser = await this.userModel.findByEmail(payload.email);

    if (!foundUser) {
      return res.status(status.UNAUTHORIZED).json({
        success: false,
        message: "Sorry, we could not find this user in our database!",
      });
    }

    const { code, email, token } = foundUser.createResetPasswordToken(4);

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

  /**
   * Resend verify email token Controller
   * @route {GET} /api/v1/auth/verify/resend-token
   * @access public
   */
  public resendVerifyEmailToken = async (req: CustomRequest, res: Response) => {
    const { data, error } = verifyAuthorization(req);

    const payload = data as { email: string };

    if (error || !payload.email)
      sendError.unauthorizationError("Your session expired, please try again.");

    const foundUser = await this.userModel.findByEmail(payload.email);

    if (!foundUser) {
      return res.status(status.UNAUTHORIZED).json({
        success: false,
        message: "Sorry, we could not find this user in our database!",
      });
    }

    const { code, email, token, username } =
      foundUser.createEmailVerificationToken(4);

    const mail = new Email();

    const mailOptions = emailVerificationResendTemplate(username, code);

    await mail.viaNodemailer({ ...mailOptions, to: email });

    res.setHeader("Authorization", token);

    return res.status(status.OK).json({
      success: true,
      message: `A code has been sent to ${obscureEmail(email)}.`,
    });
  };

  /**
   * Controller verifies the reset-password code
   * @route {POST} /api/v1/auth/verify-token
   * @access public
   */
  public verifyPasswordResetToken = async (
    req: CustomRequest,
    res: Response
  ) => {
    const { password_reset_code } = req.form as { password_reset_code: string };

    const { data, error } = verifyAuthorization(req);

    if (error)
      sendError.unauthorizationError("Your session expired, please try again.");

    const { code, email, expiresAt } = data as {
      code: number;
      email: string;
      expiresAt: number;
    };

    const foundUser = await this.userModel.findByEmail(email);

    if (!foundUser) {
      return res.status(status.UNAUTHORIZED).json({
        success: false,
        message:
          "Oops! It seems like that email is not registered with us. Try again.",
      });
    }

    if (+password_reset_code !== +code)
      sendError.unauthorizationError(
        "Oops! That code was not a match, try again."
      );

    if (Date.now() > expiresAt)
      sendError.unauthorizationError("Sorry, that code expired. Try again.");

    res.setHeader("Authorization", foundUser.createAccessToken());

    return res.status(status.OK).json({
      success: true,
      message: "Voila! You can now create a new password.",
    });
  };

  /**
   * Reset password Controller
   * @route {PATCH} /api/v1/auth/reset-password
   * @access public
   */
  public resetPassword = async (req: CustomRequest, res: Response) => {
    const { new_password } = req.form as PasswordReset;

    const { data, error } = verifyAuthorization(req);

    const { userID } = data as typeof req.user;

    if (error || !userID)
      sendError.unauthorizationError("Your session expired, please try again.");

    const foundUser = await this.userModel.findByIdIncludePassword(userID);

    if (!foundUser) sendError.unauthorizationError();

    foundUser.password = new_password;
    await foundUser.save();

    const username = `${foundUser.firstName} ${foundUser.lastName}`;

    const mailOptions = newPasswordSuccessTemplate(username);

    const mail = new Email();

    await mail.viaNodemailer({ ...mailOptions, to: foundUser.email });

    res.setHeader("Authorization", foundUser.createAccessToken());

    return res.status(status.OK).json({
      success: true,
      message: "Your password has been updated successfully. ",
      data: { user: foundUser },
    });
  };
}

/**
 * Instance of the UserController Class
 * @description User routes Handlers Class
 * @instance {UserController}
 */
export const userController = new UserController();
