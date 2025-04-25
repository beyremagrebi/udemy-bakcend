import mongoose, { Model } from 'mongoose';
import { SubjectLycee } from 'square/Lycee/models/PlanDetude/Subject';
/**
 * @author khouloud ben hlel
 * @param req
 * @param res
 * @returns
 */
export type SubjectDocument = SubjectLycee;

export const getSubjectModel = (scholarityType: string): Model<SubjectDocument> => {
  if (scholarityType === 'lycee') {
    return mongoose.connection.model<SubjectDocument>(
      'SubjectLycee',
      new mongoose.Schema({}, { strict: false }),
      'subjectLycees',
    );
  }
  return mongoose.connection.model<SubjectDocument>(
    'SubjectCollege',
    new mongoose.Schema({}, { strict: false }),
    'subjectColleges',
  );
};
