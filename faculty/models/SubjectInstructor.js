const mongoose = require('mongoose');

const schema = new mongoose.Schema({
    subject: {type: mongoose.Schema.Types.ObjectId, ref: 'SubjectFaculty', required: true},
    instructor: {type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true},
    numberOfSessions: {type: Number, required: true},
});

const SubjectInstructor = mongoose.model('SubjectInstructor', schema);

module.exports = SubjectInstructor;
