const mongoose = require("mongoose")

const schema = mongoose.Schema({
    type: { type: String },
    numberOfSessions: { type: Number, default: 1 },
    totalNumberOfSessions: { type: Number, default: 1 },
    timePreference: { type: String, enum: ["morning", "afternoon", null], default: null },
    hasPerFortnightSessions: { type: Boolean, default: null },
    hasSuccessiveSessions: { type: Boolean, default: null },

    // Relations
    bloc: { type: mongoose.Types.ObjectId, ref: "BlocCollege" },
    salles: [{ type: mongoose.Types.ObjectId, ref: "SalleCollege" }],
    subject: { type: mongoose.Types.ObjectId, ref: "SubjectCollege", required: true },
    profs: [{ type: mongoose.Types.ObjectId, ref: "User" }],
})

const SubjectType = mongoose.model("SubjectTypeCollege", schema, "subjectTypeColleges", { strict: false })

module.exports = SubjectType

