import mongoose, { model, Schema } from 'mongoose';
import { ISessionCollege } from '../types/session.interface';
import { DayEnum } from './timetable.config.model';

// Define session schema
const sessionSchema = new Schema<ISessionCollege>(
  {
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    day: { type: String, enum: Object.values(DayEnum), required: true },
    isPerFortnight: { type: Boolean, default: false },
    week: { type: String },
    color: { type: String, enum: ['success', 'info', 'warning', 'danger'] },
    timetable: {
      type: Schema.Types.ObjectId,
      ref: 'TimetableCollege',
      required: true,
    },
    subject: { type: Schema.Types.ObjectId, ref: 'SubjectCollege' },
    subjectType: { type: Schema.Types.ObjectId, ref: 'SubjectTypeCollege' },
    instructor: { type: Schema.Types.ObjectId, ref: 'User' },
    room: { type: Schema.Types.ObjectId, ref: 'SalleCollege' },
    mainPlaning: { type: Schema.Types.ObjectId, ref: 'MainPlannigCollege' },
    class: { type: Schema.Types.ObjectId, ref: 'ClasseCollege' },
    duree: { type: String },
  },
  { timestamps: true },
);

// ✅ Fix the overwrite model error using mongoose.models
export const SessionModelCollege =
  mongoose.models.SessionCollege ||
  model<ISessionCollege>('SessionCollege', sessionSchema, 'C-sessions');
