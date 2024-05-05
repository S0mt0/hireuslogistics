import { Document, HydratedDocument, Model, ObjectId } from "mongoose";

/** Interface describing the `Review` schema */
export interface IReview {
  /** star rating  */
  rating: number;

  /** description or message of review */
  description: string;

  /** user who made the review */
  reviewedBy: { display_name: string; email: string };

  /** Rider that was reviewed */
  belongsTo: ObjectId;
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
