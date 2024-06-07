import mongoose from "mongoose";

import { ICategories, IAppListModel } from "..";
import { transformSchema } from "../../../../library";

const categoriesSchema = new mongoose.Schema<ICategories, IAppListModel>(
  {
    business_categories: [{ type: String, lowercase: true, trim: true }],
    package_categories: [{ type: String, lowercase: true, trim: true }],
    cancellation_reasons: [{ type: String, lowercase: true, trim: true }],
  },

  {
    toObject: transformSchema(["_id"]),
    toJSON: transformSchema(["_id"]),
  }
);

export const AppList = mongoose.model<ICategories, IAppListModel>(
  "App-List",
  categoriesSchema
);
