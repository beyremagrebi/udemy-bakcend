const mongoose = require("mongoose")

const schema = mongoose.Schema({
  type: { type: String },
  numberOfSessions: { type: Number, default: 1 },
  timePreference: { type: String, enum: ["morning", "afternoon"], default: null },
  hasPerFortnightSessions: { type: Boolean, default: null },
  hasSuccessiveSessions: { type: Boolean, default: null },
  bloc: { type: mongoose.Types.ObjectId, ref: "BlocFaculty" },
  salles: [{ type: mongoose.Types.ObjectId, ref: "SalleFaculty" }],
  profs: [{ type: mongoose.Types.ObjectId, ref: "User" }],
  subject: {
    type: mongoose.Types.ObjectId,
    ref: "SubjectFaculty",
    required: true,
  },
  avaibility: [{ type: mongoose.Types.ObjectId, ref: "SessionFaculty" }],
})

const SubjectType = mongoose.model("SubjectType", schema, "subjectTypes", { strict: false })

module.exports = SubjectType

