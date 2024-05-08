import { NextFunction, Response } from "express";

import { CustomRequest } from "../../types";
import { sendError, verifyAuthorization } from "../../library";

/**
 * Verify if user has correct access to resources that they try to access.
 *
 * The middleware checks if there is an access token present in the headers of their request, that must also start with "Bearer " keyword.
 *
 * This is especially used when requested resources are unique to indiviual users i.e Users will be allowed to retrieve only data or resources that they create.
 * @yields If verification is successful, it assigns a `userId`, `account_type`, and `roles` value to the `req.user` object
 */

export const authenticator = (
  req: CustomRequest,
  _: Response,
  next: NextFunction
) => {
  const { data, error } = verifyAuthorization(req);
  if (error) sendError.unauthorizationError(error);

  if (typeof data !== "string")
    req.user = {
      userId: data?.userId,
      account_type: data?.account_type,
      roles: data?.roles,
    };

  next();
};
