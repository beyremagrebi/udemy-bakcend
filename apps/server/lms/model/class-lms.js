const { default: mongoose } = require("mongoose");

const classSchema = new mongoose.Schema({
    name: { type: String, required: true },
    students: [{ type: mongoose.Types.ObjectId, ref: "User" }],
    instructors: [{ type: mongoose.Types.ObjectId, ref: "User" }],
    modules: [{ type: mongoose.Types.ObjectId, ref: "ModuleLMS" }],
    scholarityConfigId: {
        type: mongoose.Types.ObjectId,
        ref: "ScholarityConfig",
    },
}, { timestamps: true  , strict: false },
);

const ClassLMS = mongoose.model(
    "ClasseLMS",
    classSchema,
    "classe-lms",

);
module.exports = ClassLMS;