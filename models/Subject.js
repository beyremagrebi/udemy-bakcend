const mongoose = require("mongoose");

const subjectSchema = new mongoose.Schema({
  name: { type: String, required:true, maxlength:50 },
  coeff: { type: Number, default: 1 },
  credit:{type:Number},
  facilityId:{ type: mongoose.Types.ObjectId, ref: "Facility" },
  status: { type: Boolean }, // active or not...
  instructors: [{ type: mongoose.Types.ObjectId, ref: "User" }],
  classes: [{ type: mongoose.Types.ObjectId, ref: "Classe" }], // throw the classes we can retrive the list of students they stady this subject
  enterpriseId: { type: mongoose.Types.ObjectId, ref: "Enterprise" },
  specialities: [{ type: mongoose.Types.ObjectId, ref: "speciality" }],
  module: { type: mongoose.Types.ObjectId, ref: "module" },
  usersAccess: {
    students: [{ type: mongoose.Types.ObjectId, ref: 'User' }],
    instructors: [{ type: mongoose.Types.ObjectId, ref: 'User' }],
  },
  departements: [{ type: mongoose.Types.ObjectId, ref: "departement"}],
  lessons: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'lesson'
  }],
});

module.exports = mongoose.model("Subject", subjectSchema, "subjects", {
  strict: false,
});
