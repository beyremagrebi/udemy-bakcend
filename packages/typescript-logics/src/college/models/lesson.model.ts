import { Document, model, Schema, Types } from 'mongoose';

interface IStudyMaterial {
  _id: Types.ObjectId; 
  displayName: string;
  fileName: string;
}

export interface ILessonCollege extends Document {
  title: string;
  description?: string;
  studyMaterials: IStudyMaterial[];
  SubjectTypeId: Types.ObjectId;
  instructorId: Types.ObjectId;
  classeId: Types.ObjectId;
  sharedSubjectId: Types.ObjectId;
  quizzes: Types.ObjectId[];
  meetCode?: string;
  isLocked: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const lessonCollegeSchema = new Schema<ILessonCollege>(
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
    SubjectTypeId: { type: Schema.Types.ObjectId, ref: 'SubjectTypeCollege' },
    instructorId: { type: Schema.Types.ObjectId, ref: 'User' },
    classeId: { type: Schema.Types.ObjectId, ref: 'ClasseCollege' },
    sharedSubjectId: { type: Schema.Types.ObjectId, ref: 'SharedSubjectLycee' },
    //quizzes: [{ type: Types.ObjectId, ref: "QuizFaculty" }],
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

export const LessonCollege = model<ILessonCollege>(
  'LessonCollege',
  lessonCollegeSchema,
);
