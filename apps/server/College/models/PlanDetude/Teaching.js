const mongoose = require("mongoose");
const schema = new mongoose.Schema({
    subjectType: { type: mongoose.Schema.Types.ObjectId, ref: 'SubjectTypeCollege', required: true },
    instructor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
});

const Teaching = mongoose.model('TeachingCollege', schema, 'teachingColleges', { strict: false });
module.exports = Teaching;