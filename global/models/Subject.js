const mongoose = require("mongoose");

const subjectSchema = new mongoose.Schema({
  name: { type: String, required: true, maxlength: 50 },
  code: { type: String },
  coefficient: { type: Number, default: 1 },
  credit: { type: Number },
  facilityId: { type: mongoose.Types.ObjectId, ref: "Facility" },
  level: { type: mongoose.Types.ObjectId, ref: "Level" },
  module: { type: mongoose.Types.ObjectId, ref: "module" },
  semester: { type: mongoose.Types.ObjectId, ref: "Semester" },
  categorie: { type: String, enum: ["Matiere", "PFE", "PFA", "Stage", "PI"] },
  type: [{ type: mongoose.Types.ObjectId, ref: "SubjectType" }],
  usersAccess: {
    students: [{ type: mongoose.Types.ObjectId, ref: "User" }],
    instructors: [{ type: mongoose.Types.ObjectId, ref: "User" }],
  },
});

module.exports = mongoose.model("Subject", subjectSchema, "subjects", {
  strict: false,
});
