const { Schema, model } = require("mongoose")
const DayEnum = require("./DayEnum")
const User = require("../../../global/models/User")

const schema = new Schema({
  sessionsPerWeek: { type: Number },
  workingTime: [
    {
      day: { type: String, enum: DayEnum, required: true },
      start: { type: String },
      end: { type: String },
      isOff: { type: Boolean, default: false },
    },
  ],

  // References
  instructor: { type: Schema.Types.ObjectId, ref: "Instructor", required: true },
})

schema.post("save", async (doc) => {
  await User.findByIdAndUpdate(doc.instructor, {
    $set: { planning: doc._id },
  })
})

const Planning = model("Planning", schema, "plannings")

module.exports = Planning
