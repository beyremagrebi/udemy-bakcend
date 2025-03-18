const mongoose = require("mongoose")

const sharedSubjectSchema = new mongoose.Schema({
  originalSubject: { type: mongoose.Types.ObjectId, ref: "SubjectCenter" },
  name: { type: String, required: true },
  instructor: { type: mongoose.Types.ObjectId, ref: "User" }, // Single reference to instructor
  scholarityConfigId: {
    type: mongoose.Types.ObjectId,
    ref: "ScholarityConfig",
  },
  sharedWithClasses: [{ type: mongoose.Types.ObjectId, ref: "ClasseCenter" }], // Classes without access
  isPaid: { type: Boolean, default: false }, // Indicates if the subject is free or paid
  price: { type: Number, default: 1 }, // Optional, for paid subjects, default is 0 for free subjects
  studentsPais: [{ type: mongoose.Types.ObjectId, ref: "User" }],
})

const SharedSubject = mongoose.model(
  "SharedSubject",
  sharedSubjectSchema,
  "sharedSubjects"
)

module.exports = SharedSubject
