import { Document, model, Schema, Types } from 'mongoose';

interface IAssignmentResultCollege extends Document {
  response: Types.ObjectId;
  student: Types.ObjectId;
  instructor: Types.ObjectId;
  note: number;
  feedback?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const assignmentResultCollegeSchema = new Schema<IAssignmentResultCollege>(
  {
    response: {
      type: Schema.Types.ObjectId,
      ref: 'assignmentResponseCenter',
      required: true,
    },
    student: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    instructor: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    note: {
      type: Number,
      required: true,
      min: 0,
    },
    feedback: {
      type: String,
    },
  },
  { timestamps: true },
);

const AssignmentResultCollege = model<IAssignmentResultCollege>(
  'assignmentResultCenterCollege',
  assignmentResultCollegeSchema,
  'assignment_results_centersCollege',
);

export default AssignmentResultCollege;
