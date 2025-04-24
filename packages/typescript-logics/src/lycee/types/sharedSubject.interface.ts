import {Document , Types} from "mongoose";



export interface ISharedSubjectLycee extends Document {
  originalSubject: Types.ObjectId;
  name: string;
  instructor: Types.ObjectId;
  scholarityConfigId: Types.ObjectId;
  sharedWithClasses: Types.ObjectId[];
  isPaid: boolean;
  price: number;
  studentsPais: Types.ObjectId[];
  createdAt?: Date;
  updatedAt?: Date;
}