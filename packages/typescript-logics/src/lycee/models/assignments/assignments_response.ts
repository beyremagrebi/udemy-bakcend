import { Document, Schema, Types, model, models } from 'mongoose';

interface IResponseMaterial {
  displayName: string;
  fileName: string;
}

interface IAssignmentResponseLycee extends Document {
  assignment: Types.ObjectId;
  student: Types.ObjectId;
  responseMaterials: IResponseMaterial[];
  responseNumber?: string;
  result?: Types.ObjectId;
  date: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

const assignmentResponseLyceeSchema = new Schema<IAssignmentResponseLycee>(
  {
    assignment: {
      type: Schema.Types.ObjectId,
      ref: 'assignmentCenterLycee',
      required: true,
    },
    student: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    responseMaterials: [
      {
        _id: false,
        displayName: { type: String },
        fileName: { type: String },
      },
    ],
    responseNumber: {
      type: String,
    },
    result: {
      type: Schema.Types.ObjectId,
      ref: 'assignmentResultCenterLycee',
    },
    date: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true },
);

assignmentResponseLyceeSchema.pre('save', async function (next) {
  const response = this as IAssignmentResponseLycee;
  if (response.isNew && !response.responseNumber) {
    try {
      const count = await model<IAssignmentResponseLycee>(
        'assignmentResponseCenterLycee',
      ).countDocuments({ assignment: response.assignment });
      response.responseNumber = 'EX' + String(count + 1).padStart(6, '0');
    } catch (error) {
      return next(error as Error);
    }
  }
  next();
});

const AssignmentResponseLycee =
  models?.AssignmentResponseLycee ||
  model<IAssignmentResponseLycee>(
    'assignmentResponseCenterLycee',
    assignmentResponseLyceeSchema,
    'assignment_responses_centersLycee',
  );

export default AssignmentResponseLycee;
