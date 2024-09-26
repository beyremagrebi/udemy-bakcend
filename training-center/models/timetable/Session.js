const { Schema, model, Types } = require("mongoose")
const DayEnum = require("../../../enums/DayEnum")

const schema = new Schema({
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  day: { type: String, enum: DayEnum },
  color: { type: String, enum: ["success", "info", "warning", "danger"] },

  timetable: { type: Types.ObjectId, ref: "TimetableTC", required: true },
  subject: { type: Types.ObjectId, ref: "SubjectCenter", required: true },
  instructor: { type: Types.ObjectId, ref: "User", required: true },
})

const Session = model("SessionTC", schema, "tc-sessions")

module.exports = Session
