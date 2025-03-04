const mongoose = require("mongoose");
const examTypeSchema = new mongoose.Schema({
    name: { type: String },
    configFormules: [{ type: mongoose.Types.ObjectId, ref: "FormuleLycee" }],
    scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
});
const ExamType = mongoose.model("ExamTypeLycee", examTypeSchema, "examTypeLycees", { strict: false });
module.exports = ExamType;