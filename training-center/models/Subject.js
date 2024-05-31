const mongoose = require("mongoose");

const subjectSchema = new mongoose.Schema({
  name: { type: String, required: true },
  instructors: [{ type: mongoose.Types.ObjectId, ref: "User" }],
  scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
  blockedStudents: [{ type: mongoose.Types.ObjectId, ref: "User" }], 
});

const Subject = mongoose.model(
  "SubjectCenter",
  subjectSchema,
  "subjectCenters",
  { strict: false }
);
module.exports = Subject;


