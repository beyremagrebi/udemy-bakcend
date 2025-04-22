
import { Schema, model, Types, Document } from "mongoose";

interface IAttendanceStatusLycee  {
  presence: 'Present' | 'Absent' | 'Absent Justifié' | 'Neutre';
  exactTime: string;
  validate: 'Valide' | 'Non valide' | '';
}

interface IAttendanceInstructorLycee extends Document {
  mainPlaning: Types.ObjectId;
  session: Types.ObjectId;
  bloc: Types.ObjectId;
  salle: Types.ObjectId;
  status: IAttendanceStatusLycee[];
  createdAt?: Date;
  updatedAt?: Date;
}

const attendanceInstructorLyceeSchema = new Schema<IAttendanceInstructorLycee>(
  {
    mainPlaning: { 
      type: Schema.Types.ObjectId, 
      ref: "l-main-Plannig",
      required: true
    },
    session: {
      type: Schema.Types.ObjectId,
      ref: 'l-sessions',
      required: true
    },
    bloc: {
      type: Schema.Types.ObjectId,
      ref: 'blocLycees',
      required: true
    },
    salle: {
      type: Schema.Types.ObjectId,
      ref: 'salleLycees',
      required: true
    },
    status: [
      {
        presence: {
          type: String,
          enum: ['Present', 'Absent', 'Absent Justifié', 'Neutre'],
          default: 'Neutre'
        },
        exactTime: {
          type: String,
          required: true
        },
        validate: {
          type: String,
          enum: ['Valide', 'Non valide', ''],
          default: ''
        }
      }
    ]
  },
  { timestamps: true }
);

const AttendanceInstructorLycee = model<IAttendanceInstructorLycee>(
  "AttendanceInstructorLycee",
  attendanceInstructorLyceeSchema,
  "AttendanceInstructorLycee"
);

export default AttendanceInstructorLycee;