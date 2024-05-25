import { IReviewModel } from "../interface";
import { Review } from "../model";

import { sendError } from "../../../../library";
import { IShipmentModel } from "../../../shipment/database/interface";
import { Shipment } from "../../../shipment/database/model";

/** Review Service Class. */
export class ReviewService {
  public libName = "Review";
  private reviewModel: IReviewModel;
  private shipmentModel: IShipmentModel;

  constructor() {
    this.reviewModel = Review;
    this.shipmentModel = Shipment;
  }

  public async addReview(data: any) {
    const reviewExists = await this.reviewModel.findOne(data);

    if (reviewExists)
      sendError.duplicateRequestError("Review already submitted");

    const review = await this.reviewModel.create(data);

    const shipment = await this.shipmentModel.findById(review.shipment);

    shipment.reviewed = true;
    await shipment.save();

    return review;
  }
}

/**
 * Instance of the ReviewService class used to handle review-related database queries
 */
export const reviewService = new ReviewService();
