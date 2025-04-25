import { Document, model, models, Schema, Types } from 'mongoose';

interface IAssignmentMaterial {
  displayName: string;
  fileName: string;
}

interface IAssignmentLycee extends Document {
  title: string;
  description?: string;
  subject: Types.ObjectId;
  classe: Types.ObjectId;
  creator: Types.ObjectId;
  assignmentType: 'quiz' | 'file';
  quiz?: Types.ObjectId;
  assignmentMaterials: IAssignmentMaterial[];
  response_assignment: Types.ObjectId[];
  date: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

const assignmentLyceeSchema = new Schema<IAssignmentLycee>(
  {
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
    },
    subject: {
      type: Schema.Types.ObjectId,
      ref: 'SubjectCenter',
      required: true,
    },
    classe: {
      type: Schema.Types.ObjectId,
      ref: 'ClasseCenter',
      required: true,
    },
    creator: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    assignmentType: {
      type: String,
      enum: ['quiz', 'file'],
      required: true,
    },
    quiz: {
      type: Schema.Types.ObjectId,
      ref: 'QuizCenter',
    },
    assignmentMaterials: [
      {
        _id: false,
        displayName: { type: String },
        fileName: { type: String },
      },
    ],
    response_assignment: [
      { type: Schema.Types.ObjectId, ref: 'assignmentResponseCenter' },
    ],
    date: {
      type: Date,
      required: true,
      validate: {
        validator: function (value: Date) {
          return value > new Date();
        },
        message: 'The date must be in the future.',
      },
    },
  },
  { timestamps: true },
);

const AssignmentLycee =
  models?.AssignmentLycee ||
  model<IAssignmentLycee>(
    'assignmentCenterLycee',
    assignmentLyceeSchema,
    'assignments_centersLycee',
  );

export default AssignmentLycee;
