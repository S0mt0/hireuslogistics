import Joi from "joi";

import { IReport } from "../database/interface";

/** Joi Validation Schema for a report data */
export const ReportRiderDataSchema = Joi.object<IReport>({
  message: Joi.string().trim().min(10).required(),
  rider: Joi.string().required(),
}).required();
