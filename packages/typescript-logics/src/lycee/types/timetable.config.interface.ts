import { Document, Types } from "mongoose";
// import { DayEnum } from "../../../enums/DayEnum";
export enum DayEnum {
  MONDAY = "Monday",
  TUESDAY = "Tuesday",
  WEDNESDAY = "Wednesday",
  THURSDAY = "Thursday",
  FRIDAY = "Friday",
  SATURDAY = "Saturday",
  SUNDAY = "Sunday",
}
interface TimeSlot {
  startTime: string;
  endTime: string;
}

interface WorkingDay {
  day: DayEnum;
  morning?: TimeSlot;
  afternoon?: TimeSlot;
}

interface Pause {
  start: string;
  end: string;
}

export interface ITimetableConfigLycee extends Document {
  _id?: Types.ObjectId;
  name: string;
  isNightClasses: boolean;
  morning: TimeSlot;
  afternoon?: TimeSlot;
  workingDays: WorkingDay[];
  pauseList?: Pause[];
  sessionDurationInMin: number;
  ScholarityConfigId: Types.ObjectId;
  MainPlanning?: Types.ObjectId[];
}
