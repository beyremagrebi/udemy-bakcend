import { Types } from "mongoose";

export interface ITimetable {
  _id?: Types.ObjectId;
  config: Types.ObjectId;
  class: Types.ObjectId;
  sessions: Types.ObjectId[];
  ScholarityConfigId: Types.ObjectId;
  DateDebut: Date;
  DateFin: Date;
  mainPlaning: Types.ObjectId;
  sousPeriodeId: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}
