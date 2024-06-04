const mongoose = require("mongoose");

const classeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  parcour: { type: mongoose.Types.ObjectId, ref: "Parcours" },
  abilityMaximum: { type: Number },
  periode: { type: mongoose.Types.ObjectId, ref: "PeriodFaculty" },
  students: [{ type: mongoose.Types.ObjectId, ref: "User" }],
  scholarityConfigId: {
    type: mongoose.Types.ObjectId,
    ref: "ScholarityConfig",
  },
  subjectInstructors: [{ type: mongoose.Types.ObjectId, ref: "SubjectInstructor" }],
  instructors: [{ type: mongoose.Types.ObjectId, ref: "User" }],
  groupNumber: { type: Number },
  avaibility: [{ type: mongoose.Types.ObjectId, ref: "SessionFaculty" }],
});

const Classe = mongoose.model(
  "ClasseFaculty",
  classeSchema,
  "classeFaculties",
  { strict: false }
);
module.exports = Classe;
