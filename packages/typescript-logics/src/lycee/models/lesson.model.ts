/**
 * @author khouloud ben hlel
 * @param req
 * @param res
 * @returns
 */
import { Schema, model, Types, Document } from "mongoose";

interface IStudyMaterial {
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
  //quizzes: Types.ObjectId[];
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
        displayName: { type: String },
        fileName: { type: String },
      },
    ],
    SubjectTypeId: [{ type: Schema.Types.ObjectId, ref: "SubjectTypeLycee" }],
    instructorId: { type: Schema.Types.ObjectId, ref: "User" },
    classeId: { type: Schema.Types.ObjectId, ref: "ClasseLycee" },
    sharedSubjectId: { type: Schema.Types.ObjectId, ref: "SharedSubjectLycee" },
    //quizzes: [{ type: Types.ObjectId, ref: "QuizFaculty" }],
    meetCode: {
      type: String,
    },
    isLocked: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const LessonLycee = model<ILessonLycee>(
  "LessonLycee",
  lessonLyceeSchema,
  "LessonLycee"
);

export default LessonLycee;
