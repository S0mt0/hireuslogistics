import { Document, HydratedDocument, Model, Types } from "mongoose";

export interface IProduct {
  /** Name of product */
  name: string;

  /** Description of product */
  description: string;

  /** url to product coverPhotoUrl image */
  coverPhotoUrl: string;

  /** array of urls of product photos */
  photos: string[];

  /** Remaining units of products */
  units: number;

  /** Price of single unit of product */
  price: {
    currency: string;
    value: number;
  };

  /** Availability of products */
  available: boolean;

  /** Vendor of product */
  vendor: Types.ObjectId;
}

/** Interface describing the `Product` model
 * @description Defines custom static methods on model
 */
export interface IProductModel extends Model<IProduct> {
  /** finds all product by a specific `vendor` */
  findAllByVendor(vendor: string): Promise<HydratedDocument<IProduct>>[];
}

/** Interface describing the `Product` mongo document */
export interface ProductDoc extends Document<{}, {}, IProduct> {}
