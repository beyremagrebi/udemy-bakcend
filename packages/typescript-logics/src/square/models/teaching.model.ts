import mongoose, { Model } from 'mongoose';
import { TeachingLycee } from 'square/Lycee/models/PlanDetude/Teaching';

export type TeachingDocument = TeachingLycee;

export const getTeachingModel = (
  scholarityType: string,
): Model<TeachingDocument> => {
  if (scholarityType === 'lycee') {
    return mongoose.connection.model<TeachingDocument>(
      'TeachingLycee',
      new mongoose.Schema({}, { strict: false }),
      'teachingLycees',
    );
  }
  return mongoose.connection.model<TeachingDocument>(
    'TeachingCollege',
    new mongoose.Schema({}, { strict: false }),
    'teachingColleges',
  );
};
