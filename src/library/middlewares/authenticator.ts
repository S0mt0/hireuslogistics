import { NextFunction, Response } from "express";

import { CustomRequest } from "../../types";
import { sendError, verifyJwtToken } from "../../library";

/**
 * Verify if user has correct access to resources that they try to access.
 *
 * The middleware checks if there is an access token present in the headers of their request, that must also start with "Bearer " keyword.
 *
 * This is especially used when requested resources are unique to indiviual users i.e Users will be allowed to retrieve only data or resources that they create.
 * @yields If verification is successful, it assigns a `userId` and `role` value to the `req.user` object
 */

export const authenticator = (
  req: CustomRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = (req.headers?.authorization ||
    req.headers?.Authorization) as string;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    sendError.unauthorizationError("Missing valid authorization headers");
  }

  const accessToken = authHeader.split(" ")[1];
  const { data, error } = verifyJwtToken(accessToken);

  if (error) sendError.unauthorizationError(error);

  if (typeof data !== "string")
    req.user = {
      userId: data?.userId,
      accountType: data?.account_type,
      roles: data?.roles,
    };

  next();
};
