import { NextFunction, Response } from "express";

import { CustomRequest, TUserRoles } from "../../types";
import { sendError } from "../../library/errors";

export const validateRoles =
  (allowedRoles: TUserRoles[], options?: { message?: string }) =>
  (req: CustomRequest, _: Response, next: NextFunction) => {
    const roles = req.user?.roles;

    if (!roles || !roles?.length)
      sendError.unauthorizationError(
        options?.message ||
          "You don't have enough permissions to access this route."
      );

    const isAllowed = allowedRoles
      .map((role) => roles.includes(role))
      .some((val) => val === true);
<<<<<<< HEAD
    
=======
>>>>>>> origin/main

    if (!isAllowed) {
      sendError.unauthorizationError(
        options?.message ||
          "You don't have enough permissions to access this route."
      );
    }

    next();
  };
