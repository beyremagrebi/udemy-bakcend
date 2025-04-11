import { Schema, model, Types, Document } from "mongoose";

interface IStudyMaterial {
  displayName: string;
  fileName: string;
}

interface ILessonCollege extends Document {
  title: string;
  description?: string;
  studyMaterials: IStudyMaterial[];
  SubjectTypeId: Types.ObjectId;
  instructorId: Types.ObjectId;
  classeId: Types.ObjectId;
  sharedSubjectId: Types.ObjectId;
  //quizzes: Types.ObjectId[];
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
        displayName: { type: String },
        fileName: { type: String },
      },
    ],
    SubjectTypeId: { type: Schema.Types.ObjectId, ref: "SubjectTypeLycee" },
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

const LessonCollege = model<ILessonCollege>(
  "LessonCollege",
  lessonCollegeSchema,
  "LessonCollege"
);

export default LessonCollege;
