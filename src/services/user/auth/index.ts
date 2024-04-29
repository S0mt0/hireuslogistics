import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import { UserService, userService } from "../database/service";
import { IUserModel } from "../database/interface";
import { User } from "../database/model";

import {
  CustomRequest,
  EmailVerify,
  PasswordReset,
  SignUpPayload,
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
 * After `request` has gone through validation middleware, all the validated values would be spread into the `req.body` property (hence, no further need to validate data in the controllers) which contains all the ***required payload*** needed for further operations by respective controllers
 * @description User Authentication Class containing several user route controllers/handlers mainly for authentication
 */
export class AuthService {
  public db = "User";
  protected userModel: IUserModel;
  protected service: UserService;
  protected mail: Email;

  constructor() {
    this.service = userService;
    this.userModel = User;
    this.mail = new Email();
  }

  /**
   * Registers a new user
   * @route {POST} /api/v1/auth/sign-up
   * @access public
   */
  public signUp = async (req: CustomRequest, res: Response) => {
    const { code, email, token, username } = await this.service.createUser(
      req.body
    );

    const mailOptions = emailVerificationTemplate(username, code);

    await this.mail.viaNodemailer({ ...mailOptions, to: email });

    res.setHeader("Authorization", token);

    return res.status(status.CREATED).json({
      success: true,
      message: `Registration successful. Verify your email with the code that was sent to ${obscureEmail(email)}`,
    });
  };

  /**
   * Verifies a user's email
   * @route {POST} /api/v1/auth/verify-email
   * @access public
   */
  public verifyEmail = async (req: CustomRequest, res: Response) => {
    const { verification_code } = req.body;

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
   * Handles user login
   * @route {POST} /api/v1/auth/login
   * @access public
   */
  public logIn = async (req: CustomRequest, res: Response) => {
    const { user, accessToken } = await this.service.authenticate(req.body);

    if (!user.verified) {
      const { code, email, token, username } =
        user.createEmailVerificationToken();

      const mailOptions = emailVerificationResendTemplate(username, code);

      await this.mail.viaNodemailer({ ...mailOptions, to: email });

      res.setHeader("Authorization", token);

      return res.status(status.UNAUTHORIZED).json({
        success: false,
        message: `Verify your email with the code that was sent to ${obscureEmail(user.email)}`,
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
   * Hnadles request to initiate resetting forgotten password
   * @route {POST} /api/v1/auth/forgot-passord
   * @access public
   */
  public resetPasswordRequest = async (req: CustomRequest, res: Response) => {
    const foundUser = await this.userModel.findByEmail(req.body.email);

    if (!foundUser) {
      return res.status(status.UNAUTHORIZED).json({
        success: false,
        message:
          "Oops! It seems like that email is not registered with us. Try again.",
      });
    }

    const { code, email, token } = foundUser.createResetPasswordToken();

    const username = `${foundUser.first_name} ${foundUser.last_name}`;

    const mailOptions = resetPasswordTemplate(username, code);

    await this.mail.viaNodemailer({ ...mailOptions, to: email });

    res.setHeader("Authorization", token);

    return res.status(status.OK).json({
      success: true,
      message: `A code has been sent to ${obscureEmail(email)}`,
    });
  };

  /**
   * Handles request to resend code used to initiate resetting forgotten password
   * @route {GET} /api/v1/auth/resend-token
   * @access public
   */
  public resendPasswordResetToken = async (
    req: CustomRequest,
    res: Response
  ) => {
    const { data, error } = verifyAuthorization(req);

    if (error) sendError.unauthorizationError(error);

    const payload = data as { email: string };

    if (!payload.email) sendError.unauthorizationError();

    const foundUser = await this.userModel.findByEmail(payload.email);

    if (!foundUser) {
      return res.status(status.UNAUTHORIZED).json({
        success: false,
        message: "Sorry, we could not find this user in our database!",
      });
    }

    const { code, email, token } = foundUser.createResetPasswordToken(4);

    const username = `${foundUser.first_name} ${foundUser.last_name}`;

    const mailOptions = resetPasswordTemplate(username, code);

    await this.mail.viaNodemailer({ ...mailOptions, to: email });

    res.setHeader("Authorization", token);

    return res.status(status.OK).json({
      success: true,
      message: `A code has been sent to ${obscureEmail(email)}`,
    });
  };

  /**
   * Handles request to resend email verification code
   * @route {GET} /api/v1/auth/verify/resend-token
   * @access public
   */
  public resendVerifyEmailToken = async (req: CustomRequest, res: Response) => {
    const { data, error } = verifyAuthorization(req);

    if (error) sendError.unauthorizationError(error);

    const payload = data as { email: string };
    if (!payload.email) sendError.unauthorizationError();

    const foundUser = await this.userModel.findByEmail(payload.email);

    if (!foundUser) {
      return res.status(status.UNAUTHORIZED).json({
        success: false,
        message: "Sorry, we could not find this user in our database!",
      });
    }

    const { code, email, token, username } =
      foundUser.createEmailVerificationToken();

    const mailOptions = emailVerificationResendTemplate(username, code);

    await this.mail.viaNodemailer({ ...mailOptions, to: email });

    res.setHeader("Authorization", token);

    return res.status(status.OK).json({
      success: true,
      message: `A code has been sent to ${obscureEmail(email)}`,
    });
  };

  /**
   * Handles verification of the code used to reset password
   * @route {POST} /api/v1/auth/verify-token
   * @access public
   */
  public verifyPasswordResetToken = async (
    req: CustomRequest,
    res: Response
  ) => {
    const { password_reset_code } = req.body;

    const { data, error } = verifyAuthorization(req);

    if (error) sendError.unauthorizationError(error);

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
   * Handles resetting forgotten password
   * @route {PUT} /api/v1/auth/reset-password
   * @access public
   */
  public resetPassword = async (req: CustomRequest, res: Response) => {
    const { new_password } = req.body;

    const { data, error } = verifyAuthorization(req);

    if (error) sendError.unauthorizationError(error);

    const { userId } = data as typeof req.user;

    if (!userId) sendError.unauthorizationError();

    const foundUser = await this.userModel.findById(userId);

    if (!foundUser)
      sendError.unauthorizationError(
        "Sorry, we could not find this user in our database!"
      );

    foundUser.password = new_password;
    await foundUser.save();

    const username = `${foundUser.first_name} ${foundUser.last_name}`;

    const mailOptions = newPasswordSuccessTemplate(username);

    await this.mail.viaNodemailer({ ...mailOptions, to: foundUser.email });

    res.setHeader("Authorization", foundUser.createAccessToken());

    return res.status(status.OK).json({
      success: true,
      message: "Your password has been updated successfully.",
      data: { user: foundUser },
    });
  };
}
