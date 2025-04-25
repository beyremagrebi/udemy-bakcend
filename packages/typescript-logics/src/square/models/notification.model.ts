import mongoose, { Model } from 'mongoose';
import { INotification } from 'square/global/models/Notification';

export type NotificationDocument = INotification;

export const getNotificationModel = (): Model<NotificationDocument> => {
  return mongoose.connection.model<NotificationDocument>(
    'Notification',
    new mongoose.Schema({}, { strict: false }),
    'notifications',
  );
};
