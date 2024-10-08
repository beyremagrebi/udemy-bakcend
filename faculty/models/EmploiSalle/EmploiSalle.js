const { Schema, model, Types } = require("mongoose")
const DayEnum = require("../../../enums/DayEnum")
const Timetable = require("./Timetable")

const schema = new Schema({
    DatePresnece : {} ,
    Presence: { type: String, enum: ["Present", "Absent","neutre"] },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    week: { type: String },      
    color: { type: String, enum: ["success", "info", "warning", "danger"] },
    timetable: { type: Types.ObjectId, ref: "TimetableFaculty" },
    subject: { type: Types.ObjectId, ref: "SubjectFaculty" },
    subjectType: { type: Types.ObjectId, ref: "SubjectType" },
    instructor: { type: Types.ObjectId, ref: "User" },
    room: { type: Types.ObjectId, ref: "SalleFaculty" },
    class: { type: Types.ObjectId, ref: "ClasseFaculty" }, 
})


const Session = model("SessionFaculty", schema, "f-sessions")

module.exports = Session
