import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import { CustomRequest } from "../types";
import { User, userService } from "../services/users/database";
import { accounts, envs, timeIn, userRoles } from "../config";
import {
  Email,
  obscureEmail,
  sendError,
  template,
  verifyAuthorization,
} from "../library";

const mail = new Email();

export const signUp = async (req: CustomRequest, res: Response) => {
  let payload = req.body;
  const allowed_admins_list = envs.adminList();

  const accountExists = await User.findOne({
    email: payload?.email,
  });

  if (accountExists)
    sendError.duplicateRequestError(
      "Email already in use. Please log in, or try again."
    );

  if (allowed_admins_list.includes(payload.emai)) {
    payload = {
      ...payload,
      roles: [
        userRoles.ADMIN,
        userRoles.SUPER_ADMIN,
        userRoles.USER,
        userRoles.MANAGER,
      ],
      account_type: accounts.ADMIN,
    };
  } else {
    payload = {
      ...payload,
      roles: [userRoles.AGENT, userRoles.USER],
      account_type: accounts.AGENT,
    };
  }

  const user = await User.create(payload);
  const { code, email, token } = user.createEmailVerificationToken();

  const mailOptions = template.others.emailVerificationTemplate(
    user.fullName,
    code
  );

  await mail.viaNodemailer({ ...mailOptions, to: email });

  res.setHeader("Authorization", token);
  res.status(status.CREATED).json({
    success: true,
    message: `Registration successful. Verify your email with the code that was sent to ${obscureEmail(email)}`,
  });
};

export const verifyEmail = async (req: CustomRequest, res: Response) => {
  const { verification_code } = req.body;

  const { data, error } = verifyAuthorization(
    req,
    "That code was valid for 1 hour. Please try again."
  );

  if (error) sendError.unauthorizationError(error);

  const user = await userService.authenticateEmail({
    ...data,
    verification_code,
  });

  res.setHeader("Authorization", user.createAccessToken());
  return res.status(status.OK).json({
    success: true,
    message: "Email verification successful",
    data: { user },
  });
};

export const logIn = async (req: CustomRequest, res: Response) => {
  const payload = req.body;

  const user = await userService.authenticate(payload);

  const accessTokenExpiresIn = timeIn.minutes[5];
  const accessToken = user.createAccessToken(accessTokenExpiresIn);

  // Check if email of user trying to login is verified. If it is not yet verified, mail them a verification code instead,else log them in.
  if (!user.verified_email) {
    const { code, email, token } = user.createEmailVerificationToken();

    const mailOptions = template.others.emailVerificationTemplate(
      user.fullName,
      code
    );

    await mail.viaNodemailer({ ...mailOptions, to: email });

    res.setHeader("Authorization", token);
    return res.status(status.FORBIDDEN).json({
      success: false,
      message: `Your email has not been verified. Use the code that was sent to ${obscureEmail(email)}`,
    });
  }

  const refreshTokenExpiresIn = timeIn.hours[1];
  const refresh_token = user.createAccessToken(refreshTokenExpiresIn);

  user.refresh_token = refresh_token;
  await user.save();

  res.cookie("refresh_token", refresh_token, {
    secure: true,
    httpOnly: true,
    sameSite: "none",
    maxAge: refreshTokenExpiresIn,
  });

  res.setHeader("Authorization", accessToken);
  return res.status(status.OK).json({
    success: true,
    message: "Login successful",
    data: { user: user },
  });
};

export const forgotPassword = async (req: CustomRequest, res: Response) => {
  const { email } = req.body;

  const user = await User.findOne({ email });
  const { code, token } = user.createResetPasswordToken();

  const mailOptions = template.others.resetPasswordTemplate(
    user.fullName,
    code
  );

  await mail.viaNodemailer({ ...mailOptions, to: user.email });

  res.setHeader("Authorization", token);
  return res.status(status.OK).json({
    success: true,
    message: `A code has been sent to ${obscureEmail(user.email)}`,
  });
};

export const verifyPasswordResetCode = async (
  req: CustomRequest,
  res: Response
) => {
  const payload = req.body;

  const { data, error } = verifyAuthorization(
    req,
    "That code was valid for 15 minutes. Please try again."
  );

  if (error) sendError.unauthorizationError(error);
  const token = await userService.verifyPasswordResetCode({
    ...data,
    ...payload,
  });

  res.setHeader("Authorization", token);
  return res.status(status.OK).json({
    success: true,
    message: "You rock! Now, let's create you a new password.",
  });
};

/**
 * Handles resetting forgotten password
 * @route {PUT} /api/v1/auth/reset-password
 * @access export const
 */
export const resetPassword = async (req: CustomRequest, res: Response) => {
  const payload = req.body;

  const { data, error } = verifyAuthorization(req);
  if (error) sendError.unauthorizationError(error);

  if (!data.userId) sendError.unauthorizationError();

  const user = await userService.resetPassword({
    ...data,
    ...payload,
  });

  const mailOptions = template.others.newPasswordSuccessTemplate(user.fullName);

  await mail.viaNodemailer({ ...mailOptions, to: user.email });

  res.setHeader("Authorization", user.createAccessToken());
  return res.status(status.OK).json({
    success: true,
    message: "Voila! Your password was changed successfully",
    data: { user },
  });
};

/**
 * Handles request to resend code used to initiate resetting forgotten password
 * @route {GET} /api/v1/auth/password/resend-code
 * @access export const
 */
export const resendPasswordResetCode = async (
  req: CustomRequest,
  res: Response
) => {
  const { data, error } = verifyAuthorization(req);
  if (error) sendError.unauthorizationError(error);

  if (!data.email) sendError.unauthorizationError();

  const user = await User.findOne({ email: data.email });

  const { token, code, email } = user.createResetPasswordToken();

  const mailOptions = template.others.resetPasswordTemplate(
    user.fullName,
    code
  );

  await mail.viaNodemailer({
    ...mailOptions,
    to: user.email,
  });

  res.setHeader("Authorization", token);
  return res.status(status.OK).json({
    success: true,
    message: `A code has been sent to ${obscureEmail(email)}`,
  });
};

/**
 * Handles request to resend email verification code
 * @route {GET} /api/v1/auth/email/resend-code
 * @access export const
 */
export const resendEmailVerificationCode = async (
  req: CustomRequest,
  res: Response
) => {
  const { data, error } = verifyAuthorization(req);
  if (error) sendError.unauthorizationError(error);

  if (!data.email) sendError.unauthorizationError();

  const user = await User.findOne({ user: data.email });
  const { code, token, email } = user.createEmailVerificationToken();

  const mailOptions = template.others.emailVerificationResendTemplate(
    user.fullName,
    code
  );

  await mail.viaNodemailer({
    ...mailOptions,
    to: user.email,
  });

  res.setHeader("Authorization", token);
  return res.status(status.OK).json({
    success: true,
    message: `A code has been sent to ${obscureEmail(email)}`,
  });
};
