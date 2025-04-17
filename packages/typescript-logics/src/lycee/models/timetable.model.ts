import mongoose, { Schema, model } from "mongoose";
import { Timetable } from "../types/timetable.interface";

const timetableSchema = new Schema<Timetable>(
  {
    config: { type: Schema.Types.ObjectId, ref: "TimetableConfigLycee" },
    class: { type: Schema.Types.ObjectId, ref: 'ClasseLycee', required: true },
    sessions: [{ type: Schema.Types.ObjectId, ref: "SessionLycee" }],
    periode: { type: Schema.Types.ObjectId, ref: "PeriodLycee" },
    ScholarityConfigId: { type: Schema.Types.ObjectId, ref: "ScholarityConfig" },
    DateDebut: { type: Date, required: true },
    DateFin: { type: Date, required: true },
    mainPlaning: { type: Schema.Types.ObjectId, ref: "MainPlannigLycee" },
  },
  { timestamps: true }
);

export const TimetableLycee = model<Timetable>("TimetableLycee", timetableSchema, "l-timetables");
