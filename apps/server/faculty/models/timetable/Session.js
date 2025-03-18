const { Schema, model, Types } = require("mongoose")
const DayEnum = require("../../../enums/DayEnum")
const Timetable = require("./Timetable")

const schema = new Schema({
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  day: { type: String, enum: DayEnum },
  isPerFortnight: { type: Boolean, default: false },
  week: { type: String, enum: ["A", "B", null] },
  color: { type: String, enum: ["success", "info", "warning", "danger"] },
  timetable: { type: Types.ObjectId, ref: "TimetableFaculty" },
  subject: { type: Types.ObjectId, ref: "SubjectFaculty" },
  subjectType: { type: Types.ObjectId, ref: "SubjectType" },
  instructor: { type: Types.ObjectId, ref: "User" },
  room: { type: Types.ObjectId, ref: "SalleFaculty" },
  mainPlaning: { type: Types.ObjectId, ref: "MainPlannig" },
  class:{ type: Types.ObjectId, ref: "ClasseFaculty" },
  duree : {type:String}
})

schema.post("insertMany", async function(docs, next) {
  try {
    const timetableIds = [...new Set(docs.map(doc => doc.timetable.toString()))]

    // Cr eate an object to store sessions by timetable ID
    const sessionsByTimetable = {}

    // Loop through each unique timetable ID
    for (const timetableId of timetableIds) {
      // Initialize sessions array for each timetable ID
      sessionsByTimetable[timetableId] = []
    }

    // Populate sessions for each timetable ID
    for (const doc of docs) {
      sessionsByTimetable[doc.timetable.toString()].push(doc._id) 
    }

    // Use bulkWrite to update all timetables in one go
    const bulkOps = timetableIds.map(timetableId => ({
      updateOne: {
        filter: { _id: timetableId },
        update: { sessions: sessionsByTimetable[timetableId] },
      },
    }))

    await Timetable.bulkWrite(bulkOps)

    next()
  } catch (error) {
    console.log(error)
    next(error)
  }
})
const Session = model("SessionFaculty", schema, "f-sessions")

module.exports = Session
