import mongoose, { Schema, model, models } from "mongoose";
import { ITimetableCollege } from "../types/timetable.interface";

const timetableSchema = new Schema<ITimetableCollege>(
  {
    config: { type: Schema.Types.ObjectId, ref: "TimetableConfigCollege" },
    class: { type: Schema.Types.ObjectId, ref: 'ClasseCollege', required: true },
    sessions: [{ type: Schema.Types.ObjectId, ref: "SessionCollege" }],
    periode: { type: Schema.Types.ObjectId, ref: "PeriodCollege" },
    ScholarityConfigId: { type: Schema.Types.ObjectId, ref: "ScholarityConfig" },
    DateDebut: { type: Date, required: true },
    DateFin: { type: Date, required: true },
    mainPlaning: { type: Schema.Types.ObjectId, ref: "MainPlannigCollege" },
  },
  { timestamps: true }
);

export const TimetableCollege =models.TimetableCollege || model<ITimetableCollege>("TimetableCollege", timetableSchema, "C-sessions");