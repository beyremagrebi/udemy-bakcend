import { Document, model, Schema, Types } from 'mongoose';

interface IResponseMaterial {
  displayName: string;
  fileName: string;
}

interface IAssignmentResponseCollege extends Document {
  assignment: Types.ObjectId;
  student: Types.ObjectId;
  responseMaterials: IResponseMaterial[];
  responseNumber?: string;
  result?: Types.ObjectId;
  date: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

const assignmentResponseCollegeSchema = new Schema<IAssignmentResponseCollege>(
  {
    assignment: {
      type: Schema.Types.ObjectId,
      ref: 'assignmentCenterCollege',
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
      ref: 'assignmentResultCenterCollege',
    },
    date: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true },
);

assignmentResponseCollegeSchema.pre('save', async function (next) {
  const response = this as IAssignmentResponseCollege;
  if (response.isNew && !response.responseNumber) {
    try {
      const count = await model<IAssignmentResponseCollege>(
        'assignmentResponseCenterCollege',
      ).countDocuments({ assignment: response.assignment });
      response.responseNumber = 'EX' + String(count + 1).padStart(6, '0');
    } catch (error) {
      return next(error as Error);
    }
  }
  next();
});

const AssignmentResponseCollege = model<IAssignmentResponseCollege>(
  'assignmentResponseCenterCollege',
  assignmentResponseCollegeSchema,
  'assignment_responses_centersCollege',
);

export default AssignmentResponseCollege;
