const { Schema, model, Types } = require("mongoose")

const schema = new Schema({
  // References
  timetableConfig: { type: Types.ObjectId, ref: "TimetableConfig" },
  class: { type: Types.ObjectId, ref: "ClasseFaculty" },
  sessions: [{ type: Types.ObjectId, ref: "Session" }],
})

schema.pre("deleteOne", { document: true, query: false }, async function(next) {
  try {
    const sessionModel = model("Session")
    await sessionModel.deleteMany({ _id: { $in: this.sessions.map(id => new Types.ObjectId(id)) } })
    next()
  } catch (error) {
    console.error(error)
    next(error)
  }
})

schema.pre("deleteMany", { document: false, query: true }, async function(next) {
  try {
    const sessionModel = model("Session")
    const timetable = await this.model.find(this.getFilter())
    await sessionModel.deleteMany({ _id: { $in: timetable.map(({ sessions }) => sessions).flat().map(id => new Types.ObjectId(id)) } })
    next()
  } catch (error) {
    console.error(error)
    next(error)
  }
})

const Timetable = model("Timetable", schema)

module.exports = Timetable
