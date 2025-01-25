import { IReviewModel } from "../interface";
import { Review } from "../model";

import { sendError } from "../../../../library";
import { IShipmentModel } from "../../../shipment/database/interface";
import { Shipment } from "../../../shipment/database/model";

/** Review Service Class. */
export class ReviewService {
  public libName = "Review";
  protected reviewModel: IReviewModel;
  protected shipmentModel: IShipmentModel;

  constructor() {
    this.reviewModel = Review;
    this.shipmentModel = Shipment;
  }

  public async addReview(data: any) {
    const reviewExists = await this.reviewModel.findOne({
      shipmentId: data?.shipmentId,
      rating: data?.rating,
      description: data?.description,
    });

    if (reviewExists)
      sendError.duplicateRequestError("Review already submitted");

    const review = await this.reviewModel.create(data);

    return review;
  }
}

/** Instance of the ReviewService class used to handle review-related database queries */
export const reviewService = new ReviewService();
