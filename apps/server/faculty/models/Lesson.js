const mongoose = require("mongoose");

const lessonSchema = mongoose.Schema({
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
  SubjectTypeId: { type: mongoose.Types.ObjectId, ref: "SubjectType" },
  instructorId: { type: mongoose.Types.ObjectId, ref: "User" },
  classeId: { type: mongoose.Types.ObjectId, ref: "ClasseFaculty" },
  sharedSubjectId: { type: mongoose.Types.ObjectId, ref: "SharedSubjectFaculty" },
  quizzes: [{ type: mongoose.Types.ObjectId, ref: "QuizFaculty" }],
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

const Lesson = mongoose.model(
  "LessonFac",
  lessonSchema,
  "LessonFacs",
  { strict: false },
)

module.exports = Lesson
