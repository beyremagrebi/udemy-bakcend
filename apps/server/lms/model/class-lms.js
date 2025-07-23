const { default: mongoose } = require("mongoose");

const classSchema = new mongoose.Schema({
    name: { type: String, required: true },
    students: [{ type: mongoose.Types.ObjectId, ref: "User" }],
    instructors: [{ type: mongoose.Types.ObjectId, ref: "User" }],
    courses: [{ type: mongoose.Types.ObjectId, ref: "CourseLMS" }],
    scholarityConfigId: {
        type: mongoose.Types.ObjectId,
        ref: "ScholarityConfig",
        required: true
    },
}, { timestamps: true  , strict: false },
);

const ClassLMS = mongoose.model(
    "ClasseLMS",
    classSchema,
    "classe-lms",

);
module.exports = ClassLMS;