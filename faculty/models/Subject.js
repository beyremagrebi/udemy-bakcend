const mongoose = require("mongoose")

const subjectSchema = new mongoose.Schema({
  name: { type: String, required: true },
  code: { type: String, required: true },
  coefficient: { type: Number, default: 1 },
  credit: { type: Number },
  categorie: { type: String, enum: ["Matiere", "PFE", "PFA", "Stage", "PI"] },
  icon: { type: Number }, // Material icon / EXP : 0xe55a
  color: { type: String }, // HTML Color code / EXP : AABBCC

  // Relations
  scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
  types: [{ type: mongoose.Types.ObjectId, ref: "SubjectType" }],
  module: { type: mongoose.Types.ObjectId, ref: "Module" },
  formule: { type: mongoose.Types.ObjectId, ref: "FormuleFaculty" },
  instructor: { type: mongoose.Types.ObjectId, ref: "User" },
})

const Subject = mongoose.model(
  "SubjectFaculty",
  subjectSchema,
  "subjectFaculties",
  { strict: false },
)

module.exports = Subject


