import { Document, HydratedDocument, Model, Types } from "mongoose";

/** Interface describing the `Review` schema */
export interface IReview {
  /** star rating  */
  rating: number;

  riderId: Types.ObjectId;

  /** description or message of review */
  description: string;

  /** user who made the review */
  reviewedBy: Types.ObjectId;

  /** shipment that was reviewed */
  shipmentId: Types.ObjectId;
}

/** Interface describing the `Review` model
 * @description Defines custom static methods on model
 */
export interface IReviewModel extends Model<IReview> {
  /** finds all review by a specific `rating` number*/
  findAllByRating(rating: number): Promise<HydratedDocument<IReview>>[];
}

/** Interface describing the `Review` mongo document */
export interface ReviewDoc extends Document<{}, {}, IReview> {}
