import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";
import { sendError, validateObjectId } from "../../../library";
import {
  NotificationService,
  notificationService,
} from "../../notification/database";
import { CustomRequest } from "types";

export class NotificationController {
  private service: NotificationService;

  constructor() {
    this.service = notificationService;
  }

  public getUserNotification = async (req: CustomRequest, res: Response) => {
    const { recipientId } = req.params;
    // const rider = req.session.rider;

    if (!recipientId) sendError.BadRequestError("Missing recipient id");
    validateObjectId(recipientId);

    const notifications = await this.service.getUserNotifications(recipientId);

    if (!notifications.length)
      sendError.notfoundError("No notifications found for this role.");

    return res.status(status.OK).json({
      success: true,
      message: "Notification Successfully Fetch",
      data: { notifications },
    });
  };

  public getSingleNotification = async (req: CustomRequest, res: Response) => {
    const { notificationId, userId } = req.params; // Extract notification ID & user ID from request parameters
    const notification = await this.service.getNotificationById(
      notificationId,
      userId // Ensure the user owns this notification
    );

    if (!notification) sendError.notfoundError("No notifications found");

    return res.status(status.OK).json({
      success: true,
      message: "Notification Successfully Fetch",
      data: { notification },
    });
  };

  public markNotificationAsRead = async (req: CustomRequest, res: Response) => {
    const { notificationId, userId } = req.params; // Extract notification ID & user ID from request parameters

    const notification = await this.service.getNotificationById(
        notificationId,
        userId // Ensure the user owns this notification
      );

    if (!notification) sendError.notfoundError("No notifications found");

    notification.status = "read";
    notification.save();

    return res.status(status.OK).json({
      success: true,
      message: "Notification Successfully Fetch",
      data: { notification },
    });
  };
}

/** Class containing all shipment routes handlers */
export const controller = new NotificationController();
