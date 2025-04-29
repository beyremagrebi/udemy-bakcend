import mongoose, { Model } from 'mongoose';
import { ISalleLycee } from 'square/lycee/models/PlanDetude/parametre/Salle';

export type SalleDoccument = ISalleLycee;

export const getSalleModel = (scholarityType: string): Model<SalleDoccument> => {
  if (scholarityType === 'lycee') {
    return mongoose.connection.model<SalleDoccument>(
      'SalleLycee',
      new mongoose.Schema({}, { strict: false }),
      'salleLycees',
    );
  }
  return mongoose.connection.model<SalleDoccument>(
    'SalleCollege',
    new mongoose.Schema({}, { strict: false }),
    'SalleColleges',
  );
};
