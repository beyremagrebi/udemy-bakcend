const mongoose = require("mongoose");

const subjectSchema = new mongoose.Schema({
  name: { type: String, required: true },
  code: { type: String, required: true },
  coefficient: { type: Number, default: 1 },
  credit: { type: Number },
  categorie: { type: String, enum: ["Matiere", "PFE", "PFA", "Stage", "PI"] },
  types: [{ type: mongoose.Types.ObjectId, ref: "SubjectType" }],
  module: { type: mongoose.Types.ObjectId, ref: "Module" },
  scholarityConfigId: {
    type: mongoose.Types.ObjectId,
    ref: "ScholarityConfig",
  },
  configurations: [
    {
      type: {
        type: String,
        required: true,
      },
      pourcentage: {
        type: Number,
        default: 0,
      },
    },
  ],
  icon: { type: Number }, // Material icon / EXP : 0xe55a
  color: { type: String }, // HTML Color code / EXP : AABBCC

  instructor: { type: mongoose.Types.ObjectId, ref: "User" },
});

const Subject = mongoose.model(
  "SubjectFaculty",
  subjectSchema,
  "subjectFaculties",
  { strict: false }
);
module.exports = Subject;


