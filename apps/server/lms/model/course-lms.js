const { default: mongoose } = require("mongoose");

const CoursSchema = new mongoose.Schema({
    name: { type: String, required: true },
    modules: [{ type: mongoose.Types.ObjectId, ref: "ModuleLMS" }],
    scholarityConfigId: {
        type: mongoose.Types.ObjectId,
        ref: "ScholarityConfig",
        required: true
    },
}, { timestamps: true, strict: false },
);

const CourseLms = mongoose.model(
    "CourseLMS",
    CoursSchema,
    "course-lms",

);
module.exports = CourseLms;