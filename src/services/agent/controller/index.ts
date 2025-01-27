import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import { CustomRequest } from "../../../types";
import {
  Email,
  deleteImageFromCloudinary,
  obscureEmail,
  reject,
  selectivelyUpdateAgentProfile,
  sendError,
  template,
  uploadImageToCloudinary,
  verifyAuthorization,
} from "./../../../library";

import { AgentService, agentService } from "../database/service";
import { IAgentModel } from "../database/interface";
import { Agent } from "../database/model";


export class AgentController {
  public db = "Agent";
  protected service: AgentService;
  protected model: IAgentModel;
  private mail: Email;

  constructor() {
    this.service = agentService;
    this.model = Agent;
    this.mail = new Email();
  }

  /**
   * @route {POST} /api/v1/auth/agent/register
   * @access public */
  public register = async (req: CustomRequest, res: Response) => {
    const agent = await this.service.createAccount(req.body, req.session.admin);

    const { code, email, token } = agent.createEmailVerificationToken();

    const mailOptions = template.others.emailVerificationTemplate(
      agent.fullName,
      code
    );

    await this.mail.viaNodemailer({ ...mailOptions, to: email });

    res.setHeader("Authorization", token);
    return res.status(status.CREATED).json({
      success: true,
      message: `Booyah! You have just added one new agent! Activate account using the code that was sent to ${obscureEmail(email)}`,
    });
  };

  /**
   * Handles verification of email for `agent` after signup
   * @route {POST} /api/v1/auth/agent/verify-email
   * @access public
   */
  public verifyEmail = async (req: CustomRequest, res: Response) => {
    const { verification_code } = req.body;

    const { data, error } = verifyAuthorization(
      req,
      "That code was valid for 1 hour. Please try again."
    );

    if (error) sendError.unauthorizationError(error);

    const agent = await this.service.findByEmail(data?.email);
    if (!agent) reject();

    if (agent.verified_email)
      return res.status(status.OK).json({
        success: true,
        message: "This email has been verified.",
      });

    if (verification_code.toString() !== data?.code.toString())
      sendError.BadRequestError("Oops! That code was not a match, try again.");

    agent.verified_email = true;
    await agent.save();

    res.setHeader("Authorization", agent.createAccessToken());
    return res.status(status.OK).json({
      success: true,
      message: "Email verification successful",
      data: { agent: agent },
    });
  };

  /**
   * @route {POST} /api/v1/agent/login
   * @access public */
  public logIn = async (req: CustomRequest, res: Response) => {
    const agent = await this.service.authenticate(req.body);

    // Check if email of user trying to login is verified. If it is not yet verified, mail them a verification code instead,else log them in.
    if (!agent.verified_email) {
      const { code, email, token } = agent.createEmailVerificationToken();

      const mailOptions = template.others.emailVerificationResendTemplate(
        agent.fullName,
        code
      );

      await this.mail.viaNodemailer({
        ...mailOptions,
        to: email,
      });

      res.setHeader("Authorization", token);
      return sendError.unauthorizationError(
        "Please verify your account. A code was just sent to your email."
      );
    }

    res.setHeader("Authorization", agent.createAccessToken());
    return res.status(status.OK).json({
      success: true,
      message: "Login successful",
      data: { agent },
    });
  };

  /**
   * Handles request to resend email verification code
   * @route {GET} /api/v1/agenet/email/resend-code
   * @access public
   */
  public resendEmailVerificationCode = async (
    req: CustomRequest,
    res: Response
  ) => {
    const { data, error } = verifyAuthorization(req);
    if (error) sendError.unauthorizationError(error);

    const agent = await this.service.findByEmail(data?.email);
    if (!agent) reject();

    const { code, token, email } = agent.createEmailVerificationToken();

    const mailOptions = template.others.emailVerificationResendTemplate(
      agent.fullName,
      code
    );

    await this.mail.viaNodemailer({
      ...mailOptions,
      to: email,
    });

    res.setHeader("Authorization", token);
    return res.status(status.OK).json({
      success: true,
      message: `A code has been sent to ${obscureEmail(email)}`,
    });
  };

  /**
   * Handles initialization of request to reset password
   * @route {POST} /api/v1/agent/forgot-password
   * @access public */
  public forgotPassword = async (req: CustomRequest, res: Response) => {
    const { email } = req.body;

    const agent = await this.service.findByEmail(email);
    if (!agent) reject();

    const { code, token } = agent.createResetPasswordToken();

    const mailOptions = template.others.resetPasswordTemplate(
      agent.fullName,
      code
    );

    await this.mail.viaNodemailer({ ...mailOptions, to: agent.email });

    res.setHeader("Authorization", token);
    return res.status(status.OK).json({
      success: true,
      message: `A code has been sent to ${obscureEmail(agent.email)}`,
    });
  };

  public verifyPasswordResetCode = async (
    req: CustomRequest,
    res: Response
  ) => {
    const payload = req.body;

    const { data, error } = verifyAuthorization(
      req,
      "That code was valid for 15 minutes. Please try again."
    );

    if (error) sendError.unauthorizationError(error);

    const token = await this.service.verifyPasswordResetCode({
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
   * Handles request to resend code used to initiate resetting forgotten password
   * @route {GET} /api/v1/r/password/resend-code
   * @access public */
  public resendPasswordResetCode = async (
    req: CustomRequest,
    res: Response
  ) => {
    const { data, error } = verifyAuthorization(req);
    if (error) sendError.unauthorizationError(error);

    const agent = await this.service.findByEmail(data.email);
    if (!agent) reject();

    const { code, token, email } = agent.createResetPasswordToken();

    const mailOptions = template.others.resetPasswordTemplate(
      agent.fullName,
      code
    );

    await this.mail.viaNodemailer({
      ...mailOptions,
      to: email,
    });

    res.setHeader("Authorization", token);
    return res.status(status.OK).json({
      success: true,
      message: `A code has been sent to ${obscureEmail(email)}`,
    });
  };

  /**
   * Handles resetting forgotten password
   * @route {PUT} /api/v1/r/reset-password
   * @access public */
  public resetPassword = async (req: CustomRequest, res: Response) => {
    const payload = req.body;

    const { data, error } = verifyAuthorization(req);
    if (error) sendError.unauthorizationError(error);

    const agent = await this.service.resetPassword({
      ...data,
      ...payload,
    });

    const mailOptions = template.others.newPasswordSuccessTemplate(
      agent.fullName
    );

    await this.mail.viaNodemailer({ ...mailOptions, to: agent.email });

    res.setHeader("Authorization", agent.createAccessToken());
    return res.status(status.OK).json({
      success: true,
      message: "Voila! Your password was changed successfully",
      data: { agent },
    });
  };


  public getProfile = async (req: CustomRequest, res: Response) => {
    return res
      .status(status.OK)
      .json({ success: true, data: { agent: req.session.agent } });
  };


  public setAddress = async (req: CustomRequest, res: Response) => {
    const agent = req.session.agent;

    agent.addresses = req.body;
    agent.defaultAddress = false;
    await agent.save();

    return res.status(status.OK).json({
      success: true,
      message: "Your address has been updated",
      data: { agent },
    });
  };


  public changePassword = async (req: CustomRequest, res: Response) => {
    const payload = req.body;
    const agent = req.session.agent;

    const oldPasswordIsValid = await agent.verifyPassword(payload.old_password);

    if (!oldPasswordIsValid)
      sendError.BadRequestError("Current password is incorrect");

    agent.password = payload.new_password;
    await agent.save();

    return res
      .status(status.OK)
      .json({ success: true, message: "Password update successful" });
  };

  
  public updateProfile = async (req: CustomRequest, res: Response) => {
    let payload = req.body;
    const file = req.files;
    const agent = req.session.agent;

    if (agent.status === "suspended")
      sendError.unauthorizationError(
        "Your account has been suspended👊🚫! Please contact the admin."
      );

    const oldAvatarUrl = agent.avatarUrl;
    let avatarUrl = agent.avatarUrl;

    if (
      file &&
      file?.avatar &&
      Object.keys(file.avatar).length &&
      Object.values(file.avatar).length
    ) {
      avatarUrl = await uploadImageToCloudinary(file.avatar);

      // Delete rider's old profile avatar after successful profile update and image upload to save cloud storage
      if (avatarUrl !== oldAvatarUrl)
        await deleteImageFromCloudinary(oldAvatarUrl);
    }

    const updated_profile = await selectivelyUpdateAgentProfile(agent, {
      ...payload,
      avatarUrl,
    });

    return res.status(status.OK).json({
      success: true,
      message: "Profile updated successfully",
      data: { agent: updated_profile },
    });
  };


  /**
   * Controller to fetch all Agent.
   * @param {CustomRequest} req - Express CustomRequest object.
   * @param {import("express").Response} res - Express response object.
   */
  public fetchAllRider = async (
    req: CustomRequest,
    res: Response
  ) => {
    const { query } = req;

    const agents =
      await this.service.getAllAgent(query);

    res.status(status.OK).json({
      success: true,
      message: "Companies and their riders fetched successfully",
      data: agents,
    });
  };
}

export const agentController = new AgentController();
