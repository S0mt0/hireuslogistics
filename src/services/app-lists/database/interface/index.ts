import { Document, Model } from "mongoose";

/** Interface describing the `Categories` schema */
export interface ICategories {
  /** List of business categories used across app */
  business_categories: string[];

  /** List of package categories used across app */
  package_categories: string[];

  /** List shipment cancellation reasons */
  cancellation_reasons: string[];
}

export interface IAppListModel extends Model<ICategories> {}

/** Interface describing the `Categories` mongo document */
export interface CategoriesDoc extends Document<{}, {}, ICategories> {}
