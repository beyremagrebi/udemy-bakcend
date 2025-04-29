import { Schema, Types, model, models } from 'mongoose';
import { IMainPlanningLycee } from '../types/mainplanning.interface';

const mainPlanningLyceeSchema = new Schema<IMainPlanningLycee>(
  {
    ScholarityConfigId: { type: Schema.Types.ObjectId, ref: 'ScholarityConfig' },
    config: { type: Schema.Types.ObjectId, ref: 'TimetableConfigLycee' },
    TimeTables: [{ type: Types.ObjectId, ref: 'TimetableLycee' }],
    validate: { type: Boolean, default: false },
    revious: [{ type: Types.ObjectId, ref: 'ReviouLycee' }],
    vote: { type: Number },
    type: { type: String, enum: ['auto', 'manuelle'] },
  },
  { timestamps: true },
);

export const MainPlanningLycee =
  models.MainPlanningLycee ||
  model<IMainPlanningLycee>(
    'MainPlanningLycee',
    mainPlanningLyceeSchema,
    'l-main-Plannig',
  );
