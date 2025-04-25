const mongoose = require('mongoose');

import { Schema, model, models } from 'mongoose';
import { IreviouCollege } from '../types/Ireviou.interface';
import { IMainPlanningCollege } from '../types/mainplanning.interface';

const reviouCollegeSchema = new Schema<IreviouCollege>({
  userId: { type: Schema.Types.ObjectId, ref: 'User' },
  rate: { type: Number },
  mainPlaning: { type: Schema.Types.ObjectId, ref: 'MainPlanningCollege' },
});

export const ReviouCollege =
  models.ReviouCollege ||
  model<IMainPlanningCollege>('ReviouCollege', reviouCollegeSchema, 'C-Revious');
