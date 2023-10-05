var mongoose = require('mongoose');


var lessonSchema = mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String
    },
    support: [{
        type: String,
    }],
    subject: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Subject'
    },
    meetCode: {
        type: String,
    }


});
module.exports = mongoose.model("lesson", lessonSchema, "lessons", { strict: false });
