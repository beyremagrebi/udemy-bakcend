import mongoose, { Schema, model } from "mongoose";
import { ITimetable } from "../types/timetable.interface";

const timetableSchema = new Schema<ITimetable>(
  {
    config: { type: Schema.Types.ObjectId, ref: "TimetableConfigLycee" },
    class: { type: Schema.Types.ObjectId, ref: "ClasseLycee" },
    sessions: [{ type: Schema.Types.ObjectId, ref: "SessionLycee" }],
    ScholarityConfigId: { type: Schema.Types.ObjectId, ref: "ScholarityConfig" },
    DateDebut: { type: Date, required: true },
    DateFin: { type: Date, required: true },
    mainPlaning: { type: Schema.Types.ObjectId, ref: "MainPlannigLycee" },
    sousPeriodeId: { type: Schema.Types.ObjectId, ref: "SousPeriodeLycee" },
  },
  { timestamps: true }
);

export const TimetableModel = model<ITimetable>("TimetableLycee", timetableSchema, "l-timetables");
