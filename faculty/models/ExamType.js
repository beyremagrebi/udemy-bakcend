const mongoose = require("mongoose");

const examTypeSchema = new mongoose.Schema({
  name: { type: String },
  configFormules: [{ type: mongoose.Types.ObjectId, ref: "ConfigFormules" }],
  scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
});

const ExamType = mongoose.model("ExamTypeFaculty", examTypeSchema, "examTypeFaculties", { strict: false });
module.exports = ExamType;
