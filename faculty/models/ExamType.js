const mongoose = require("mongoose");
const examTypeSchema = new mongoose.Schema({
  name: { type: String },
  configFormules: [{ type: mongoose.Types.ObjectId, ref: "FormuleFaculty" }],
  scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
});
const ExamType = mongoose.model("ExamTypeFaculty", examTypeSchema, "examTypeFaculties", { strict: false });
module.exports = ExamType;
