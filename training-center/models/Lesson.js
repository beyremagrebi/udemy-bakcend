const mongoose = require("mongoose")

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
        displayName: {type: String},
        fileName: {type: String},
      },
    ],
    subjectId: { type: mongoose.Types.ObjectId, ref: "SubjectCenter" },
    sharedSubjectId: { type: mongoose.Types.ObjectId, ref: "SharedSubject" },
    instructorId: { type: mongoose.Types.ObjectId, ref: "User" },
    classeId: { type: mongoose.Types.ObjectId, ref: "ClasseCenter" },
    meetCode: {
      type: String,
    },
    isLocked: {
      type: Boolean,
      default: true,
    },
    quizzes: [
      { type: mongoose.Types.ObjectId, ref: "QuizCenter" } 
    ],
  },
  { timestamps: true },
)

const Lesson = mongoose.model(
  "LessonTC",
  lessonSchema,
  "LessonTCs",
  { strict: false },
)

module.exports = Lesson
