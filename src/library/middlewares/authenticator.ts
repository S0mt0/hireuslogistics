import { NextFunction, Response } from "express";

import { CustomRequest } from "../../types";
import {
  sendError,
  validateObjectId,
  verifyAuthorization,
} from "../../library";
import { accounts } from "../../config";

import { User } from "../../services/users/database";
import { Rider } from "../../services/rider/database";
import { CompanyAccount } from "../../services/company/database";

function reject() {
  sendError.unauthorizationError(
    "Sorry, we could not find that user in our records."
  );
}

/**
 * Verify if user has correct access to resources that they try to access.
 *
 * The middleware checks if there is an access token present in the headers of their request, that must also start with "Bearer " keyword.
 *
 * This is especially used when requested resources are unique to indiviual users i.e Users will be allowed to retrieve only data or resources that they create.
 * @yields If verification is successful, it assigns a `userId`, `account_type`, and `roles` value to the `req.user` object
 */
export const authenticator = async (
  req: CustomRequest,
  _: Response,
  next: NextFunction
) => {
  const { data, error } = verifyAuthorization(req);
  if (error) sendError.unauthorizationError(error);

  if (typeof data !== "string") {
    const { userId, account_type, roles } = data;

    if (!userId) sendError.unauthorizationError();
    validateObjectId(data.userId);

    req.user = {
      userId: userId,
      account_type: account_type,
      roles: roles,
    };

    if (
      account_type === accounts.ADMIN ||
      account_type === accounts.PERSONAL ||
      account_type === accounts.VENDOR
    ) {
      const user = await User.findById(userId);

      if (!user) reject();

      req.session = { ...req.session, user };
    } else if (account_type === accounts.RIDER) {
      const rider = await Rider.findById(userId);

      if (!rider) reject();

      req.session = { ...req.session, rider };
    } else if (account_type === accounts.COMPANY) {
      const company = await CompanyAccount.findById(userId);

      if (!company) reject();

      req.session = { ...req.session, company };
    } else {
      sendError.unauthorizationError("Unsupported account type!");
    }
  }

  next();
};
