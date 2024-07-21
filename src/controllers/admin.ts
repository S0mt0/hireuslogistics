import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import { CustomRequest } from "../types";
import { User, userService } from "../services/users/database";
import { accounts, envs, timeIn, userRoles } from "../config";
import {
  deleteImageFromCloudinary,
  Email,
  obscureEmail,
  selectivelyUpdateRiderProfile,
  sendError,
  template,
  uploadImageToCloudinary,
  verifyAuthorization,
} from "../library";
import { Rider } from "../services/rider/database";
import { CompanyAccount } from "../services/company/database";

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

  if (allowed_admins_list.includes(payload.email)) {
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

/**
 * Handles request to regiter a new rider by an admin or an agent
 * @route {POST} /api/v1/a/riders
 */
export const addRider = async (req: CustomRequest, res: Response) => {
  const payload = req.body;
  const agent = req.session.user;

  const accountExists = await Rider.findOne({
    email: payload?.email,
  });

  if (accountExists)
    sendError.duplicateRequestError("Email already in use, try another one.");

  const company = await CompanyAccount.findOne({
    company_id: payload.company_id,
  });

  if (!company)
    sendError.notfoundError(
      "The company with which you are trying to register this rider was not found."
    );

  const rider = await Rider.create({
    ...payload,
    company: company._id,
    company_id: company.company_id,
    password: payload.plate_number,
    referrer: agent.referrer_code,
  });

  const { code, token, email } = rider.createEmailVerificationToken();

  const mailOptions = template.others.emailVerificationTemplate(
    rider.fullName,
    code
  );

  await mail.viaNodemailer({
    ...mailOptions,
    to: rider.email,
  });

  res.setHeader("Authorization", token);
  return res.status(status.OK).json({
    success: true,
    message: `Booyah! You have just added one new rider! Activate their account using the code that was sent to ${obscureEmail(email)}`,
  });
};

/**
 * Returns all riders registered by an agent if session is an agent, and returns the entire rider documents if session is an admin
 * @route {GET} /api/v1/a/riders
 */
export const getAllRiders = async (req: CustomRequest, res: Response) => {
  const query = req.query as Record<string, any>;
  const { sort, status } = query;
  const user = req.session.user;

  if (query?.page < 1 || query?.limit < 1)
    sendError.BadRequestError(
      "'limit' or 'page' query params must be positive numbers"
    );

  let filterQuery: Record<string, any> = {};

  if (user.account_type === accounts.AGENT) {
    filterQuery = { ...filterQuery, referrer: user.referrer_code };
  }

  let result = Rider.find(filterQuery);

  // sorting
  if (sort) {
    const sortList = sort.split(",").join(" ");
    result = result.sort(sortList);
  } else {
    result = result.sort("-createdAt"); // By default, shipments will be sorted by time of creation in descending order
  }

  // select fields
  result = result.select(
    "fullName avatarUrl status email phone first_name last_name presence rider_id -_id"
  ) as any;

  // pagination
  const page = Number(query?.page) || 1;
  const limit = Number(query?.limit) || 10;
  const skip = (page - 1) * limit;

  result = result.skip(skip).limit(limit); // By default, only the first page of 10 documents will be returned

  const riders = await result;
  const totalDocsInDB = await Rider.countDocuments(filterQuery);

  return res.status(status.OK).json({
    success: true,
    data: {
      metadata: { totalDocsInDB, nbHits: riders.length, page, limit },
      riders,
    },
  });
};

export const updateRider = async (req: CustomRequest, res: Response) => {
  const { riderId } = req.params;
  if (!riderId) sendError.BadRequestError("Missing rider ID");

  const file = req.files;
  const user = req.session.user;
  let payload = req.body;

  if (user.account_type !== accounts.ADMIN && user.status === "suspended")
    sendError.unauthorizationError(
      "Your account has been suspended👊🚫! Please contact the admin."
    );

  let filterQuery: Record<string, any> = { rider_id: riderId };

  if (user.account_type === accounts.AGENT) {
    filterQuery = { ...filterQuery, referrer: user.referrer_code };
  }

  const rider = await Rider.findOne(filterQuery);
  if (!rider)
    sendError.notfoundError(
      "That rider does not exist in our database, please try again."
    );

  const oldAvatarUrl = rider.avatarUrl;
  let avatarUrl = rider.avatarUrl;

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

  const updated_profile = await selectivelyUpdateRiderProfile(rider, {
    ...payload,
    avatarUrl,
  });

  return res.status(status.OK).json({
    success: true,
    message: "Profile updated successfully",
    data: { rider: updated_profile },
  });
};

export const getRider = async (req: CustomRequest, res: Response) => {
  const { riderId } = req.params;
  if (!riderId) sendError.BadRequestError("Missing rider ID");

  const user = req.session.user;

  if (user.account_type !== accounts.ADMIN && user.status === "suspended")
    sendError.unauthorizationError(
      "Your account has been suspended👊🚫! Please contact the admin."
    );

  let filterQuery: Record<string, any> = { rider_id: riderId };

  if (user.account_type === accounts.AGENT) {
    filterQuery = { ...filterQuery, referrer: user.referrer_code };
  }

  let result = Rider.findOne(filterQuery);

  if (user.account_type === accounts.AGENT) {
    // select fields
    result = result.select(
      "fullName first_name last_name email phone avatarUrl bio rider_id company_id bike_brand plate_number referrer guarantor company status presence engaged gender verified_email -_id"
    ) as any;
  }

  const rider = await result;

  return res.status(status.OK).json({
    success: true,
    data: {
      rider,
    },
  });
};

export const removeRider = async (req: CustomRequest, res: Response) => {
  const { riderId } = req.params;
  if (!riderId) sendError.BadRequestError("Missing rider ID");

  const user = req.session.user;

  if (user.account_type !== accounts.ADMIN && user.status === "suspended")
    sendError.unauthorizationError(
      "Your account has been suspended👊🚫! Please contact the admin."
    );

  let filterQuery: Record<string, any> = { rider_id: riderId };

  if (user.account_type === accounts.AGENT) {
    filterQuery = { ...filterQuery, referrer: user.referrer_code };
  }

  const rider = await Rider.findOneAndDelete(filterQuery);

  if (!rider) sendError.serverError(`Error deleting rider`);

  return res.status(status.OK).json({
    success: true,
    message: `Rider ${rider?.value?.rider_id ?? ""} deleted successfully`,
  });
};

// company section
/**
 * Handles request to regiter a new rider by an admin or an agent
 * @route {POST} /api/v1/a/company
 */
export const addCompany = async (req: CustomRequest, res: Response) => {
  const payload = req.body;
  const agent = req.session.user;

  const companyNameExists = await CompanyAccount.findByCompanyName(
    payload.company_name
  );

  if (companyNameExists)
    sendError.duplicateRequestError(
      "An account with that company name already exists. Please log in, or try again."
    );

  const companyEmailExists = await CompanyAccount.findByEmail(
    payload.contact?.email
  );

  if (companyEmailExists)
    sendError.duplicateRequestError(
      "An account already exists for that email. Please log in, or try again."
    );

  const company = await CompanyAccount.create({
    ...payload,
    referrer: agent.referrer_code,
  });

  const { code, token, email } = company.createEmailVerificationToken();

  const mailOptions = template.company.emailVerificationCompanyTemplate(
    company.company_name,
    code
  );

  await mail.viaNodemailer({
    ...mailOptions,
    to: company.contact.email,
  });

  res.setHeader("Authorization", token);
  return res.status(status.OK).json({
    success: true,
    message: `Booyah! You have just added one new company! Activate their account using the code that was sent to ${obscureEmail(email)}`,
  });
};

export const getAllCompanies = async (req: CustomRequest, res: Response) => {
  const query = req.query as Record<string, any>;
  const { sort, status } = query;
  const user = req.session.user;

  if (query?.page < 1 || query?.limit < 1)
    sendError.BadRequestError(
      "'limit' or 'page' query params must be positive numbers"
    );

  let filterQuery: Record<string, any> = {};

  if (user.account_type === accounts.AGENT) {
    filterQuery = { ...filterQuery, referrer: user.referrer_code };
  }

  let result = CompanyAccount.find(filterQuery);

  // sorting
  if (sort) {
    const sortList = sort.split(",").join(" ");
    result = result.sort(sortList);
  } else {
    result = result.sort("-createdAt"); // By default, shipments will be sorted by time of creation in descending order
  }

  // select fields
  result = result.select(
    "company_name company_id logoUrl contact.email -_id"
  ) as any;

  // pagination
  const page = Number(query?.page) || 1;
  const limit = Number(query?.limit) || 10;
  const skip = (page - 1) * limit;

  result = result.skip(skip).limit(limit); // By default, only the first page of 10 documents will be returned

  const companies = await result;
  const totalDocsInDB = await CompanyAccount.countDocuments(filterQuery);

  return res.status(status.OK).json({
    success: true,
    data: {
      metadata: { totalDocsInDB, nbHits: companies.length, page, limit },
      companies,
    },
  });
};

export const getCompany = async (req: CustomRequest, res: Response) => {
  const { companyId } = req.params;
  if (!companyId) sendError.BadRequestError("Missing company ID");

  const user = req.session.user;

  if (user.account_type !== accounts.ADMIN && user.status === "suspended")
    sendError.unauthorizationError(
      "Your account has been suspended👊🚫! Please contact the admin."
    );

  let filterQuery: Record<string, any> = { company_id: companyId };

  if (user.account_type === accounts.AGENT) {
    filterQuery = { ...filterQuery, referrer: user.referrer_code };
  }

  let result = CompanyAccount.findOne(filterQuery);

  if (user.account_type === accounts.AGENT) {
    // select fields
    result = result.select(
      "company_name company_id contact logoUrl about status verified_email -_id"
    ) as any;
  }

  const company = await result;

  return res.status(status.OK).json({
    success: true,
    data: {
      company,
    },
  });
};

export const removeCompany = async (req: CustomRequest, res: Response) => {
  const { companyId } = req.params;
  if (!companyId) sendError.BadRequestError("Missing company ID");

  const user = req.session.user;

  if (user.account_type !== accounts.ADMIN)
    sendError.unauthorizationError("Unauthorized! Please contact admin👷‍♂️");

  const company = await CompanyAccount.findOneAndDelete({
    company_id: companyId,
  });

  if (!company) sendError.serverError(`Error deleting company`);

  return res.status(status.OK).json({
    success: true,
    message: `"${company?.value?.company_name ?? ""}" was deleted successfully`,
  });
};
