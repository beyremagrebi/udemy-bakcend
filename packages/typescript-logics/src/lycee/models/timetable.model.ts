import mongoose, { Schema, model, models } from "mongoose";
import { ITimetableLycee } from "../types/timetable.interface";

const timetableSchema = new Schema<ITimetableLycee>(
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

export const TimetableLycee =models.TimetableLycee || model<ITimetableLycee>("TimetableLycee", timetableSchema, "C-timetables");