import Joi from "joi";

import { IReport } from "./database/interface";

/**
 * Joi Validation Schema to validate a new report using the `validate` validation middleware
 */
export const ReportValidationSchema = Joi.object<IReport>({
  message: Joi.string().trim().min(10).required(),

  reportee: Joi.string().required(),

  reportedBy: Joi.string().trim().required(),

  marked_as_seen: Joi.boolean(),
}).required();

/**
 * Joi Validation Schema to validate a report update request payload using the `validate` validation middleware
 */
export const UpdateReportValidationSchema = Joi.object<Partial<IReport>>({
  message: Joi.string().trim().min(10),

  reportee: Joi.string(),

  reportedBy: Joi.string().trim(),

  marked_as_seen: Joi.boolean(),
}).required();
