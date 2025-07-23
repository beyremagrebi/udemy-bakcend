const { default: mongoose } = require("mongoose");

const lessonSchema = new mongoose.Schema({
    name: { type: String, required: true },
    files: [{ type: String }],
    type: {
    type: String, enum: ["file", "quiz"],required: true, default: "file"
     },
    requiredTimeToPass: { type: Number, default: 5 }, // in seconds, only for 'file' type
    courseId: { type: mongoose.Types.ObjectId, ref: "CourseLMS", required: true },
    moduleId: { type: mongoose.Types.ObjectId, ref: "ModuleLMS", required: true },
    creator: { type: mongoose.Types.ObjectId, ref: "User" },
    order: { type: Number, required: true },
    quizzes: [{ type: mongoose.Types.ObjectId, ref: "QuizLMs" }],
    scholarityConfigId: {
        type: mongoose.Types.ObjectId,
        ref: "ScholarityConfig",
        required: true
    },
}, { timestamps: true });

lessonSchema.index({ courseId: 1, moduleId: 1, order: 1 });

const lessonLms = mongoose.model("lessonLMS", lessonSchema, "lesson-lms");

module.exports = lessonLms;
