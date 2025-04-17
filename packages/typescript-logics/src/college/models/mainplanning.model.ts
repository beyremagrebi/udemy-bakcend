import { Schema, model, Types, models } from "mongoose";
import { IMainPlanningCollege } from "../types/mainplanning.interface";

const mainPlanningCollegeSchema = new Schema<IMainPlanningCollege>(
  {
    ScholarityConfigId: { type: Schema.Types.ObjectId, ref: "ScholarityConfig" },
    config: { type: Schema.Types.ObjectId, ref: "TimetableConfigLycee" },
    TimeTables: [{ type: Types.ObjectId, ref: "TimetableLycee" }],
    validate: { type: Boolean, default: false },
    revious: [{ type: Types.ObjectId, ref: "Reviou" }],
    vote: { type: Number },
    type: { type: String, enum: ["auto", "manuelle"] },
  },
  { timestamps: true }
);

export const MainPlanningCollege =
  models.MainPlanningCollege || model<IMainPlanningCollege>("MainPlanningCollege", mainPlanningCollegeSchema, "C-main-Plannig");
