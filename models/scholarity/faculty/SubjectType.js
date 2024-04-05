const mongoose = require("mongoose");

const SubjectTypeSchema = mongoose.Schema({
  type: {
    type: String,
    enum: ["Cours", "TP", "TD", "Mini Projet", "PFE", "PFA", "Stage", "PI"],
  },
  duration: { type: Number, required: true },
  volumeHoraire: { type: Number, required: true },
  bloc: { type: mongoose.Types.ObjectId, ref: "BlocFaculty" },
  salles: [{ type: mongoose.Types.ObjectId, ref: "SalleFaculty" }],
  profs: [{ type: mongoose.Types.ObjectId, ref: "User" }],
  subject: {
    type: mongoose.Types.ObjectId,
    ref: "SubjectFaculty",
    required: true,
  },
  avaibility: [{ type: mongoose.Types.ObjectId, ref: "SessionFaculty" }],
});

module.exports = mongoose.model(
  "SubjectType",
  SubjectTypeSchema,
  "SubjectType",
  {
    strict: false,
  }
);

