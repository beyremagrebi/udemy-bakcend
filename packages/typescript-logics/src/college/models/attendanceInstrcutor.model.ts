import { Schema, model } from 'mongoose';
import { IAttendanceInstructorCollege } from '../types/attendanceInstructor.interface';

const attendanceInstructorCollegeSchema = new Schema<IAttendanceInstructorCollege>({
  mainPlaning: {
    type: Schema.Types.ObjectId,
    ref: 'MainPlannigCollege',
    required: true,
  },
  session: {
    type: Schema.Types.ObjectId,
    ref: 'SessionCollege',
    required: true,
  },
  bloc: {
    type: Schema.Types.ObjectId,
    ref: 'BlocCollege',
    required: true,
  },
  salle: {
    type: Schema.Types.ObjectId,
    ref: 'SalleCollege',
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

export const AttendanceInstructorCollege = model<IAttendanceInstructorCollege>(
  'AttendanceInstructorCollege',
  attendanceInstructorCollegeSchema,
  'C-attendance',
);
