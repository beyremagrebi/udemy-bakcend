// session.ts
import { Document, Types } from "mongoose";
import { IClasse } from "./timetable.interface";

export enum DayEnum {
  MONDAY = "Lundi",
  TUESDAY = "Mardi",
  WEDNESDAY = "Mercredi",
  THURSDAY = "Jeudi",
  FRIDAY = "Vendredi",
  SATURDAY = "Samedi",
  SUNDAY = "Dimanche",
}

export interface ISessionCollege extends Document {
  _id?: Types.ObjectId;
  startTime: string;
  endTime: string;
  day?: DayEnum;
  isPerFortnight?: boolean;
  week?: "A" | "B" | null;
  color?: "success" | "info" | "warning" | "danger";
  timetable: Types.ObjectId;
  subject: Types.ObjectId;
  subjectType: Types.ObjectId;
  instructor: Types.ObjectId;
  room: Types.ObjectId;
  mainPlaning: Types.ObjectId;
  class: IClasse;
  duree?: string;
}
