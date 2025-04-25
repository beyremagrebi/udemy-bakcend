import mongoose, { Model } from 'mongoose';
import { IUser } from 'square/global/models/User';

export type UserDocument = IUser;

export const getUserModel = (): Model<UserDocument> => {
  return mongoose.connection.model<UserDocument>(
    'User',
    new mongoose.Schema({}, { strict: false }),
    'users',
  );
};
