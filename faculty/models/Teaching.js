const mongoose = require('mongoose');

const schema = new mongoose.Schema({
    subjectType: {type: mongoose.Schema.Types.ObjectId, ref: 'SubjectType', required: true},
    instructor: {type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true},
});

const Teaching = mongoose.model('Teaching', schema);

module.exports = Teaching;
