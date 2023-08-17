const mongoose = require("mongoose");

const subjectSchema = new mongoose.Schema({
  name: { type: String, required:true, maxlength:50 },
  coeff: { type: Number, default: 1 },
  credit:{type:String},
  facilityId:{ type: mongoose.Types.ObjectId, ref: "Facility" },
  status: { type: Boolean }, // active or not...
  instructors: [{ type: mongoose.Types.ObjectId, ref: "User" }],
  classes: [{ type: mongoose.Types.ObjectId, ref: "Classe" }], // throw the classes we can retrive the list of students they stady this subject
  enterpriseId: { type: mongoose.Types.ObjectId, ref: "Enterprise" },
  specialities: [{ type: mongoose.Types.ObjectId, ref: "Speciality" }],
  module: { type: mongoose.Types.ObjectId, ref: "Module" },
  departements: [{ type: mongoose.Types.ObjectId, ref: "Departement" }],
});

module.exports = mongoose.model("Subject", subjectSchema, "subjects", {
  strict: false,
});
