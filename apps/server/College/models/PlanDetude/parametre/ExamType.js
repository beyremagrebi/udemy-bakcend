const mongoose = require("mongoose");
const examTypeSchema = new mongoose.Schema({
    name: { type: String },
    configFormules: [{ type: mongoose.Types.ObjectId, ref: "FormuleCollege" }],
    scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
});
const ExamType = mongoose.model("ExamTypeCollege", examTypeSchema, "examTypeColleges", { strict: false });
module.exports = ExamType;