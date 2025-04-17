import { Schema, model, Types, Document } from "mongoose";
import { IMainPlanningCollege } from "../types/mainplanning.interface";

const mainPlanningSchema = new Schema<IMainPlanningCollege>(
  {
    ScholarityConfigId: { type: Schema.Types.ObjectId, ref: "ScholarityConfig" },
    config: { type: Schema.Types.ObjectId, ref: "TimetableConfigLycee" },
    TimeTables: [{ type: Types.ObjectId, ref: "TimetableLycee" }],
    validate: { type: Boolean, default: false },
    revious: [{ type: Types.ObjectId, ref: "Reviou" }],
    vote: { type: Number },
    type: { type: String, enum: ["auto", "manuelle"] },
  },
  { timestamps: true } // Optional, if you want to track creation and update times.
);

export const MainPlanningCollege = model<IMainPlanningCollege>(
  "MainPlannigCollege",
  mainPlanningSchema,
  "C-main-Plannig"
);
