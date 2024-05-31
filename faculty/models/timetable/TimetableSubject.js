const {Schema, model, Types} = require("mongoose");

const schema = new Schema({
    timetable: {type: Types.ObjectId, ref: "Timetable"},
    subject: {type: Types.ObjectId, ref: "Subject"},
    hourlyLoad: {type: Number},
});

const Session = model("TimetableSubject", schema);

module.exports = Session;
