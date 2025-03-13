const mongoose = require("mongoose")

const schema = mongoose.Schema({
    type: { type: String },
    numberOfSessions: { type: Number, default: 1 },
    totalNumberOfSessions: { type: Number, default: 1 },
    timePreference: { type: String, enum: ["morning", "afternoon", null], default: null },
    hasPerFortnightSessions: { type: Boolean, default: null },
    hasSuccessiveSessions: { type: Boolean, default: null },

    // Relations
    bloc: { type: mongoose.Types.ObjectId, ref: "BlocLycee" },
    salles: [{ type: mongoose.Types.ObjectId, ref: "SalleLycee" }],
    subject: { type: mongoose.Types.ObjectId, ref: "SubjectLycee", required: true },
    profs: [{ type: mongoose.Types.ObjectId, ref: "User" }],
})

const SubjectType = mongoose.model("SubjectTypeLycee", schema, "subjectTypeLycees", { strict: false })

module.exports = SubjectType

