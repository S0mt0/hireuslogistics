import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import { ReviewService, reviewService } from "../database/service";

import { CustomRequest } from "../../../types";

export class ReviewController {
  private service: ReviewService;

  constructor() {
    this.service = reviewService;
  }

  /**
   * Handles reviewing a rider
   * @route {POST} /api/v1/reviews
   * @access protected
   */
  public reviewRider = async (req: CustomRequest, res: Response) => {
    const { userId } = req.user;
    const data = { ...req.body, reviewedBy: userId };

    await this.service.addReview(data);

    return res.status(status.CREATED).json({
      success: true,
      message: "Your review has been submitted",
    });
  };
}

/** Class containing all review-rider handlers */
export const controller = new ReviewController();
