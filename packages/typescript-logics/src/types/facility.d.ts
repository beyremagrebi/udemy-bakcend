declare module 'square/global/models/Facility' {
    import { Document, Model, Schema, Types } from 'mongoose';
    interface IFacility extends Document {
      _id: Types.ObjectId;
      users: Types.ObjectId[];
    }
    const FacilitySchema: Schema<IFacility>;
    const FacilityModel: Model<IFacility> = mongoose.model('Facility', FacilitySchema);
    export { IFacility, FacilityModel, FacilitySchema };
  }
  