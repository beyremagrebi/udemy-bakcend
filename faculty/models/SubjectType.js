const mongoose = require("mongoose")

const schema = mongoose.Schema({
  type: { type: String },
  numberOfSessions: { type: Number, default: 1 },
  totalNumberOfSessions: { type: Number, default: 1 },
  timePreference: { type: String, enum: ["morning", "afternoon", null], default: null },
  hasPerFortnightSessions: { type: Boolean, default: null },
  hasSuccessiveSessions: { type: Boolean, default: null },

  // Relations
  avaibility: [{ type: mongoose.Types.ObjectId, ref: "SessionFaculty" }],
  bloc: { type: mongoose.Types.ObjectId, ref: "BlocFaculty" },
  salles: [{ type: mongoose.Types.ObjectId, ref: "SalleFaculty" }],
  subject: { type: mongoose.Types.ObjectId, ref: "SubjectFaculty", required: true },
  profs: [{ type: mongoose.Types.ObjectId, ref: "User" }],
  // countPresence :
  teaching: { type: mongoose.Types.ObjectId, ref: "Teaching" },
})

const SubjectType = mongoose.model("SubjectType", schema, "subjectTypes", { strict: false })

module.exports = SubjectType

