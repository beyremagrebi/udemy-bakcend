const {Schema, model, Types} = require("mongoose");
const {dayEnum} = require("./dayEnum");

const schema = new Schema({
    startTime: {type: String, required: true},
    endTime: {type: String, required: true},
    days: [{type: String, enum: dayEnum}],
    class: {type: Types.ObjectId, ref: "ClasseFaculty"},
    sessions: [{type: Types.ObjectId, ref: "Session"}],
    subject: {type: Types.ObjectId, ref: "Subject"},
    timetableSubjects: [{type: Types.ObjectId, ref: "TimetableSubject"}],
});

schema.pre("deleteOne", {document: true, query: false}, async function (next) {
    try {
        const sessionModel = model("Session");
        await sessionModel.deleteMany({_id: {$in: this.sessions.map(id => new Types.ObjectId(id))}});
        next();
    } catch (error) {
        console.error(error);
        next(error);
    }
});

schema.pre("deleteMany", {document: false, query: true}, async function (next) {
    try {
        const sessionModel = model("Session");
        const timetable = await this.model.find(this.getFilter());
        await sessionModel.deleteMany({_id: {$in: timetable.map(({sessions}) => sessions).flat().map(id => new Types.ObjectId(id))}});
        next();
    } catch (error) {
        console.error(error);
        next(error);
    }
});

const Timetable = model("Timetable", schema);

module.exports = Timetable;
