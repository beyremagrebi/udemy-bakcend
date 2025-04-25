import { Document, model, Schema, Types } from 'mongoose';

interface IAssignmentResultLycee extends Document {
  response: Types.ObjectId;
  student: Types.ObjectId;
  instructor: Types.ObjectId;
  note: number;
  feedback?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const assignmentResultLyceeSchema = new Schema<IAssignmentResultLycee>(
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

const AssignmentResultLycee = model<IAssignmentResultLycee>(
  'assignmentResultCenterLycee',
  assignmentResultLyceeSchema,
  'assignment_results_centersLycee',
);

export default AssignmentResultLycee;
