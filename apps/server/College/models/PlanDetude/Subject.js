const mongoose = require("mongoose");

const subjectSchema = new mongoose.Schema({
    name: { type: String, required: true },
    code: { type: String, required: true },
    coefficient: { type: Number, default: 1 },
    categorie: { type: String, enum: ["Matiere", "Optional"], default: "Matiere" },
    icon: { type: Number }, // Material icon / EXP : 0xe55a
    color: { type: String }, // HTML Color code / EXP : AABBCC
    scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
    types: [{ type: mongoose.Types.ObjectId, ref: "SubjectTypeCollege" }],
    formule: { type: mongoose.Types.ObjectId, ref: "FormuleCollege" },
    instructor: { type: mongoose.Types.ObjectId, ref: "User" },
    level: { type: mongoose.Types.ObjectId, ref: "LevelCollege" },
});


const Subject = mongoose.model("SubjectCollege", subjectSchema, "subjectColleges", { strict: false });
module.exports = Subject;
