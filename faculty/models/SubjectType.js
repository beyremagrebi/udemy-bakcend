const mongoose = require("mongoose");

const schema = mongoose.Schema({
    type: {type: String},
    duration: {type: Number, required: true},
    numberOfSessions: {type: Number, default: 1},
    hasSuccessiveSessions: {type: Boolean, default: false},
    bloc: {type: mongoose.Types.ObjectId, ref: "BlocFaculty"},
    salles: [{type: mongoose.Types.ObjectId, ref: "SalleFaculty"}],
    profs: [{type: mongoose.Types.ObjectId, ref: "User"}],
    subject: {
        type: mongoose.Types.ObjectId,
        ref: "SubjectFaculty",
        required: true,
    },
    avaibility: [{type: mongoose.Types.ObjectId, ref: "SessionFaculty"}],
});

const SubjectType = mongoose.model("SubjectType", schema, "subjectTypes", {strict: false})

module.exports = SubjectType;

