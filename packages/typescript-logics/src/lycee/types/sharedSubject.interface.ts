import {Document , Types} from "mongoose";
/**
 * @author khouloud ben hlel
 * @param req
 * @param res
 * @returns
 */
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
