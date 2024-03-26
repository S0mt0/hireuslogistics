import { NextFunction, Response } from "express";
import { ObjectSchema } from "joi";

import { CustomRequest } from "../../types";
import { sendError } from "../../library/errors";

/**
 * This middleware validates ***request body*** (ie payload) against the provided *Joi* ***ObjectSchema*** representing the required payload structure and types. If `payload` passes validation, it is then attached to a new property on the `req` object called `form` after which control is then passed to the respective `controller` or `handler` from where these sanitized/validated request `payload` can be accessed for further operations.
 * @param {ObjectSchema} fieldsSchema
 * @param {ObjectSchema} fileSchema (optional)
 */
export const validate =
  (fieldsSchema: ObjectSchema, fileSchema?: ObjectSchema) =>
  (req: CustomRequest, res: Response, next: NextFunction) => {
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
