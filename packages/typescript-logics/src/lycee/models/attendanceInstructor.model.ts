import { Schema, model } from 'mongoose';
import { IAttendanceInstructorLycee } from '../types/attendanceInstructor.interface';

const attendanceInstructorSchema = new Schema<IAttendanceInstructorLycee>({
  mainPlaning: {
    type: Schema.Types.ObjectId,
    ref: 'MainPlannigLycee',
    required: true,
  },
  session: {
    type: Schema.Types.ObjectId,
    ref: 'SessionLycee',
    required: true,
  },
  bloc: {
    type: Schema.Types.ObjectId,
    ref: 'BlocLycee',
    required: true,
  },
  salle: {
    type: Schema.Types.ObjectId,
    ref: 'SalleLycee',
    required: true,
  },
  status: [
    {
      presence: {
        type: String,
        enum: ['Present', 'Absent', 'Absent Justifié', 'Neutre'],
        default: 'Neutre',
      },
      exactTime: {
        type: String,
        required: true,
      },
      validate: {
        type: String,
        enum: ['Valide', 'Non valide', ''],
        default: '',
      },
    },
  ],
});

export const AttendanceInstructorLycee = model<IAttendanceInstructorLycee>(
  'AttendanceInstructorLycee',
  attendanceInstructorSchema,
  'l-attendance',
);
