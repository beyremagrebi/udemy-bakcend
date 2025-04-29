import { Document, model, Schema, Types } from 'mongoose';

interface IStudyMaterial {
  _id: Types.ObjectId; 
  displayName: string;
  fileName: string;
}

export interface ILessonLycee extends Document {
  title: string;
  description?: string;
  studyMaterials: IStudyMaterial[];
  SubjectTypeId: Types.ObjectId[];
  instructorId: Types.ObjectId;
  classeId: Types.ObjectId;
  sharedSubjectId: Types.ObjectId;
  quizzes: Types.ObjectId[];
  meetCode?: string;
  isLocked: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const lessonLyceeSchema = new Schema<ILessonLycee>(
  {
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
    },
    studyMaterials: [
      {
        _id: { type: Schema.Types.ObjectId, auto: true },
        displayName: { type: String },
        fileName: { type: String },
      },
    ],
    SubjectTypeId: [{ type: Schema.Types.ObjectId, ref: 'SubjectTypeLycee' }],
    instructorId: { type: Schema.Types.ObjectId, ref: 'User' },
    classeId: { type: Schema.Types.ObjectId, ref: 'ClasseLycee' },
    sharedSubjectId: { type: Schema.Types.ObjectId, ref: 'SharedSubjectLycee' },
    quizzes: [{ type: Types.ObjectId, ref: "QuizLycee" }],
    meetCode: {
      type: String,
    },
    isLocked: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

export const LessonLycee = model<ILessonLycee>('LessonLycee', lessonLyceeSchema);






