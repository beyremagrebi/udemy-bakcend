const { default: mongoose } = require("mongoose");

const lessonSchema = new mongoose.Schema({
    name: { type: String, required: true },
    files: [{ type: String }],
    courseId: { type: mongoose.Types.ObjectId, ref: "CourseLMS", required: true },
    moduleId: { type: mongoose.Types.ObjectId, ref: "ModuleLMS", required: true },
    creator: { type: mongoose.Types.ObjectId, ref: "User" },
}, { timestamps: true });

lessonSchema.index({ courseId: 1, moduleId: 1 });

const lessonLms = mongoose.model("lessonLMS", lessonSchema, "lesson-lms");

module.exports = lessonLms;
