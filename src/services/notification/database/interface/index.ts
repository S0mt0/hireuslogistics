import { Document } from "mongoose";
import {
    AccountTypes,
  } from "../../../../types";
export enum NotificationType {
  SHIPMENT_CREATED = "ShipmentCreated",
  SHIPMENT_ACCEPTED = "ShipmentAccepted",
  SHIPMENT_CANCELED = "ShipmentCanceled",
}

export interface INotification {

  /** shipment notitication id */
  notification_Id: string;

  /**  shipment notitication type*/
  type: NotificationType;

  /** shipment id */
  shipmentId: string;

  /** title of the notification */
  title: string;

  /**  shipment notitication msg */
  message: string;

  /**  shipment notitication receiver */
  recipientId: string;

  /**  shipment notitication role type */
  recipientRole:  Omit<AccountTypes, 'user' | 'vendor' | 'rider'>;

  /** shipment notitication channel*/
  channel: 'email' | 'sms' | 'push';

  /** shipment notitication timestamp*/
  timestamp: Date;

  /**  shipment notitication status */
  status: 'unread' | 'read';

  /**  shipment notitication metadata */
  metadata?: {
    trackingUrl: string;
  };
}

/** Interface describing the `Notification` mongo document */
export interface NotificationDoc extends Document<{}, {}, INotification> {}
