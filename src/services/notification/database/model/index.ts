import mongoose from "mongoose";
import { INotification, NotificationType } from "../interface";
import { generateId } from "../../../../library";

const NotificationSchema = new mongoose.Schema<INotification>(
  {
    notification_Id: {
      type: String,
      required: true,
      default: () => generateId(8),
    },

    type: {
      type: String,
      enum: Object.values(NotificationType),
      required: true,
    },

    shipmentId: {
      type: String,
      required: true,
    },

    title: {
      type: String,
      required: true,
    },

    message: {
      type: String,
      required: true,
    },

    recipientId: {
      type: String,
      required: true,
    },

    recipientRole: {
      type: String,
      enum: ["user", "vendor", "rider"],
      required: true,
    },

    channel: {
      type: String,
      enum: ["email", "sms", "push"],
      default: "push",
    },

    timestamp: {
      type: Date,
      default: Date.now,
    },

    status: {
      type: String,
      enum: ["unread", "read"],
      default: "unread",
    },

    metadata: {
      trackingUrl: {
        type: String,
        required: true,
      },
    },
  },
  {
    timestamps: true,
  }
);

export const Notification = mongoose.model<INotification>(
  "Notification",
  NotificationSchema
);
