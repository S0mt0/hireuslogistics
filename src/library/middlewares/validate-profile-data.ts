import { NextFunction, Response } from "express";
import { ObjectSchema } from "joi";

import { CustomRequest } from "../../types";
import { sendError } from "../errors";

export const validateProfileData =
  (fieldsSchema: ObjectSchema, fileSchema?: ObjectSchema) =>
  (req: CustomRequest, _: Response, next: NextFunction) => {
    if (!req.body?.profileData)
      sendError.BadRequestError("`profileData` is required!");

    const payload = {
      ...req.body,
      profileData: JSON.parse(req.body?.profileData),
    };

    const { error, value } = fieldsSchema.validate(payload);

    if (error) sendError.BadRequestError(error.message);

    req.body = { ...req.body, ...value };

    if (fileSchema) {
      const { error, value: files } = fileSchema.validate(req.files);

      if (error) sendError.BadRequestError(error.message);

      req.files = { ...req.files, ...files };
    }

    next();
  };
