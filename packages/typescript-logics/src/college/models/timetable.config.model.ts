import mongoose, { Schema, model, models } from "mongoose";
import { ITimetableConfigCollege } from "../types/timetable.config.interface";


export enum DayEnum {
    MONDAY = "Monday",
    TUESDAY = "Tuesday",
    WEDNESDAY = "Wednesday",
    THURSDAY = "Thursday",
    FRIDAY = "Friday",
    SATURDAY = "Saturday",
    SUNDAY = "Sunday",
  }
const timetableSchema = new Schema<ITimetableConfigCollege>({
  name: { type: String, required: true },
  isNightClasses: { type: Boolean, required: true, default: false },
  morning: {
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
  },
  afternoon: {
    startTime: { type: String },
    endTime: { type: String },
  },
  workingDays: [
    {
      day: { type: String, enum: Object.values(DayEnum), required: true },
      morning: { type: Boolean, default: true },
      afternoon: { type: Boolean, default: true },
    },
  ],
  pauseList: {
    type: [{ start: String, end: String }],
    default: [
      { start: "10:00", end: "10:05" },
      { start: "11:35", end: "12:15" },
      { start: "13:45", end: "13:50" },
      { start: "15:20", end: "15:25" },
    ],
  },
  sessionDurationInMin: { type: Number, default: 60 },
  ScholarityConfigId: { type: Schema.Types.ObjectId, ref: "ScholarityConfig" },
  MainPlanning: [{ type: Schema.Types.ObjectId, ref: "MainPlannig" }],
});

const TimetableConfigCollege =
  models.TimetableConfigCollege || model<ITimetableConfigCollege>("TimetableConfigCollege", timetableSchema, "C-timetable-configs");

export default TimetableConfigCollege;