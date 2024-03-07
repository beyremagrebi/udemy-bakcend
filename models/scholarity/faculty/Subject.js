const mongoose = require("mongoose");

const subjectSchema = new mongoose.Schema({
  name: { type: String, required: true },
  code: { type: String, required: true },
  coefficient: { type: Number, default: 1 },
  credit: { type: Number },
  type: [
    {
      _id: false,
      typeName: { type: String, enum: ["TD", "Cours", "TP", "CI"] },
      duration: { type: Number },
    },
  ],
  module: { type: mongoose.Types.ObjectId, ref: "Module" },
  scholarityConfigId: {
    type: mongoose.Types.ObjectId,
    ref: "ScholarityConfig",
  },
});

const Subject = mongoose.model(
  "SubjectFaculty",
  subjectSchema,
  "subjectFaculties",
  { strict: false }
);
module.exports = Subject;
