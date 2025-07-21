import mongoose, { Model } from 'mongoose';
import { IFacility } from 'square/global/models/Facility';

export type FacilityDocument = IFacility;

export const getFacilityModel = (): Model<FacilityDocument> => {
  return mongoose.connection.model<FacilityDocument>(
    'Facility',
    new mongoose.Schema({}, { strict: false }),
    'facilities',
  );
};
