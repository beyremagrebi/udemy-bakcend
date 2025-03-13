const mongoose = require("mongoose");
const schema = new mongoose.Schema({
    subjectType: { type: mongoose.Schema.Types.ObjectId, ref: 'SubjectTypeLycee', required: true },
    instructor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
});

const Teaching = mongoose.model('TeachingLycee', schema, 'teachingLycees', { strict: false });
module.exports = Teaching;