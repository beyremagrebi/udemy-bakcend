import { Types } from "mongoose";

  export interface IreviouCollege extends Document {
  _id?: Types.ObjectId; 
  userId:Types.ObjectId;
  mainPlaning: Types.ObjectId;
  rate?: number;
}
