const { Schema, model, Types } = require("mongoose")

const schema = new Schema({
  class: { type: Types.ObjectId, ref: "ClasseCenter", required: true },
  sessions: [{ type: Types.ObjectId, ref: "SessionTC" }],
})

const Timetable = model("TimetableTC", schema, "tc-timetables")

module.exports = Timetable