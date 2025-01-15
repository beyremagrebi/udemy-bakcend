const mongoose = require('mongoose');

const schema = new mongoose.Schema({
    subjectType: {type: mongoose.Schema.Types.ObjectId, ref: 'SubjectType', required: true},
    instructor: {type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true},
    sousPeriode: {type: mongoose.Schema.Types.ObjectId, ref: 'SousPeriode', required: true},

    
});

const Teaching = mongoose.model('Teaching', schema);

schema.pre('remove', async function (next) {
    await this.model('subjectType').updateOne(
        {_id: this.subjectType},
        {$pull: {teachings: this._id}}
    );
    await this.model('User').updateOne(
        {_id: this.instructor},
        {$pull: {teachings: this._id}}
    );

    next();
})

module.exports = Teaching;
