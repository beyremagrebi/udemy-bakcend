const { default: mongoose } = require("mongoose");

const lessonSchema = new mongoose.Schema({
    name: { type: String, required: true },
    files: [
        {
            filename: { type: String, required: true },
            requiredTimeToPass: { type: Number, default: 60 }
        }
    ],
    type: {
        type: String, enum: ["file", "quiz"], required: true, default: "file"
    },
    requiredTimeToPass: { type: Number, default: 5 },
    courseId: { type: mongoose.Types.ObjectId, ref: "CourseLMS", required: true },
    moduleId: { type: mongoose.Types.ObjectId, ref: "ModuleLMS", required: true },
    classId: { type: mongoose.Types.ObjectId, ref: "ClasseLMS", required: true },
    creator: { type: mongoose.Types.ObjectId, ref: "User" },
    order: { type: Number, required: true },
    quizzes: [{ type: mongoose.Types.ObjectId, ref: "quizLms" }],
    scholarityConfigId: {
        type: mongoose.Types.ObjectId,
        ref: "ScholarityConfig",
        required: true
    },
    conditional: { type: Boolean, default: false },
}, { timestamps: true });

lessonSchema.index({ courseId: 1, moduleId: 1, order: 1 });

const lessonLms = mongoose.model("lessonLMS", lessonSchema, "lesson-lms");

module.exports = lessonLms;
