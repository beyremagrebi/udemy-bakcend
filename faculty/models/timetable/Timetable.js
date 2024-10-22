const { Schema, model, Types } = require("mongoose")

const schema = new Schema({
  // References
  config: { type: Types.ObjectId, ref: "TimetableConfigFaculty" },
  class: { type: Types.ObjectId, ref: "ClasseFaculty" },
  sessions: [{ type: Types.ObjectId, ref: "SessionFaculty" }],
})

schema.pre("deleteOne", { document: true, query: false }, async function(next) {
  try {
    const sessionModel = model("SessionFaculty")
    await sessionModel.deleteMany({ _id: { $in: this.sessions.map(id => new Types.ObjectId(id)) } })

    // delete related classe
    const classModel = model("ClasseFaculty")
    await classModel.deleteOne({ _id: this.class })

    next()
  } catch (error) {
    console.error(error)
    next(error)
  }
})

schema.pre("deleteMany", { document: false, query: true }, async function(next) {
  try {
    const sessionModel = model("SessionFaculty")
    const timetable = await this.model.find(this.getFilter())
    await sessionModel.deleteMany({ _id: { $in: timetable.map(({ sessions }) => sessions).flat().map(id => new Types.ObjectId(id)) } })

    // delete related classe
    const classModel = model("ClasseFaculty")
    await classModel.deleteMany({
      _id: {
        $in: timetable.map(({ class: classe }) => classe).map(id => new Types.ObjectId(id)),
      },
    })

    next()
  } catch (error) {
    console.error(error)
    next(error)
  }
})

const Timetable = model("TimetableFaculty", schema, "f-timetables")

module.exports = Timetable
