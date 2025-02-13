import { CustomGenericDocument } from "types";
import { INotification } from "../interface";
import { Notification } from "../model";

export class NotificationService {
  public db = "Notification";

  /**
   * Create a new notification
   * @param data Notification data
   * @returns Created notification
   */
  public async createNotification(data: any) {
    const notification = new Notification(data);

    await notification.save();

    // Emit event via Socket.io
    // this.io.to(data.recipientId).emit('new_notification', notification);

    return notification;
  }

  /**
   * Get notifications by user
   * @param recipientId User ID
   * @returns Notifications
   */
  public async getUserNotifications(
    recipientId: string
  ): Promise<INotification[]> {
    return await Notification.find({ recipientId }).sort({ timestamp: -1 });
  }

  /**
   * Get single notifications by user
   * @param recipientId User ID
   * @returns Notifications
   */
  async getNotificationById(
    notificationId: string,
    userId: string
  ) {
    return await Notification.findOne({
      _id: notificationId,
      recipientId: userId,
    });
  }

  /**
   * Mark a notification as read
   * @param notificationId Notification ID
   */
  public async markAsRead(notificationId: string): Promise<void> {
    await Notification.findOneAndUpdate({ notificationId }, { status: "read" });
  }

  /**
   * Delete a notification
   * @param notificationId Notification ID
   */
  public async deleteNotification(notificationId: string): Promise<void> {
    await Notification.findOneAndDelete({ notificationId });
  }
}

/** Instance of the NotificationService class used to handle notification-related database queries */
export const notificationService = new NotificationService();
