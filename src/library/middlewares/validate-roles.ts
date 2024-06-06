import { NextFunction, Response } from "express";

import { CustomRequest, TUserRoles } from "../../types";
import { sendError } from "../../library/errors";

export const validateRoles =
  (allowedRoles: TUserRoles[], message?: string) =>
  (req: CustomRequest, _: Response, next: NextFunction) => {
    const roles = req.user.roles;

    if (!roles || !roles.length)
      sendError.unauthorizationError(
        message || "You don't have enough permissions to access this resource."
      );

    const isAllowed = allowedRoles.some((role) => roles.includes(role));

    if (!isAllowed)
      sendError.unauthorizationError(
        message || "You don't have enough permissions to access this resource."
      );

    next();
  };
