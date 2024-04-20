import Joi from "joi";

import { IReport } from "./database/interface";

/** Joi Validation Schema for a report data */
export const ReportRiderDataSchema = Joi.object<IReport>({
  message: Joi.string().trim().min(10).required(),

  reportee: Joi.string().required(),

  reportedBy: Joi.string().trim().required(),
}).required();
