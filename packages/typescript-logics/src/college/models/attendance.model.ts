import { Schema, model, Types, Document } from "mongoose";

interface IAttendanceStudent {
  student: Types.ObjectId;
  presence: "present" | "absent";
  elimination: boolean;
}

interface IAttendanceCollege extends Document {
  instructor: Types.ObjectId;
  classeId: Types.ObjectId;
  subjectId: Types.ObjectId;
  sessionDate: string;
  startDate: string;
  endDate: string;
  students: IAttendanceStudent[];
  scholarityConfigId?: Types.ObjectId;
}

const AttendanceStudentSchema = new Schema({
  student: { 
    type: Schema.Types.ObjectId, 
    ref: "User", 
    required: true 
  },
  presence: {
    type: String,
    enum: ["present", "absent"],
    required: true,
  },
  elimination: {
    type: Boolean,
    default: false,
    required: true,
  },
});

const AttendanceCollegeSchema = new Schema<IAttendanceCollege>(
  {
    instructor: { 
      type: Schema.Types.ObjectId, 
      ref: "User", 
      required: true 
    },
    classeId: {
      type: Schema.Types.ObjectId,
      ref: "ClasseCollege",
      required: true,
    },
    subjectId: {
      type: Schema.Types.ObjectId,
      ref: "SubjectTypeCollege",
      required: true,
    },
    sessionDate: { type: String, required: true },
    startDate: { type: String, required: true },
    endDate: { type: String, required: true },
    students: [AttendanceStudentSchema],
    scholarityConfigId: {
      type: Schema.Types.ObjectId,
      ref: "ScholarityConfigCollege",
    },
  },
  { strict: false, timestamps: true }
);

const AttendanceCollege = model<IAttendanceCollege>(
  "AttendanceCollege",
  AttendanceCollegeSchema,
  "AttendanceCollege"
);

export default AttendanceCollege;