import { NextFunction, Response } from "express";
import Joi, { ObjectSchema } from "joi";
import { StatusCodes as status } from "http-status-codes";

import { CustomRequest } from "../../types";
import { sendError } from "../../library/errors";

export const validate =
  (fieldsSchema: ObjectSchema, fileSchema?: ObjectSchema) =>
  (req: CustomRequest, res: Response, next: NextFunction) => {
    // const schema = Joi.object().keys(fields).required();

    const payload = req.body;

    const { error, value } = fieldsSchema.validate(payload, {
      abortEarly: false,
    });

    if (error)
      sendError.BadRequestError(
        "Invalid data. Please provide all required field!",
        {
          validation_error_message: error.message,
        }
      );

    req.form = { ...req.form, ...value };

    if (fileSchema) {
      const { error, value: files } = fileSchema.validate(req.files);

      if (error) sendError.BadRequestError(error.message);

      req.form = { ...req.form, ...files };
    }

    next();
  };
