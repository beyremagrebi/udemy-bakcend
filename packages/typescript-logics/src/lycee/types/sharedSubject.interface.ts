import {Document , Types} from "mongoose";
export interface ISharedSubject extends Document {
  originalSubject: Types.ObjectId[];
  name: string;
  instructor: Types.ObjectId[];
  scholarityConfigId:Types.ObjectId[];
  sharedWithClasses: Types.ObjectId[];
  isPaid:  boolean | false;
  price:  number | 1;
  studentsPais: Types.ObjectId[];
}
