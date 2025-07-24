const { default: mongoose } = require("mongoose");
const lessonProgressSchema = new mongoose.Schema({
  userId: { type: mongoose.Types.ObjectId, ref: "User", required: true },
  lessonId: { type: mongoose.Types.ObjectId, ref: "lessonLMS", required: true },
  completedQuizzes: [{ type: mongoose.Types.ObjectId, ref: "quizLms" }],
  startedAt: { type: Date },
  lastViewedAt: { type: Date },
  totalTimeSpent: { type: Number, default: 0 },
  fileProgress: [{
    filename: String,
    totalTimeSpent: { type: Number, default: 0 },
    isCompleted: { type: Boolean, default: false }
  }],
  isCompleted: { type: Boolean, default: false },
});


const LessonProgressLMS= mongoose.model("LessonProgressLMs", lessonProgressSchema,"lesson-progress-Lms");
module.exports = LessonProgressLMS;
