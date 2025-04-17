import { Types } from "mongoose";

  export interface IMainPlanningCollege extends Document {
  _id?: Types.ObjectId; // Make sure _id is defined as ObjectId
  ScholarityConfigId: Types.ObjectId;
  config: Types.ObjectId;
  TimeTables: Types.ObjectId[];
  validate?: boolean;
  revious?: Types.ObjectId[];
  vote?: number;
  type?: "auto" | "manuelle";
}
