const { Schema, model } = require("mongoose")
const DayEnum = require("../../enums/DayEnum")
const User = require("./User")

const schema = new Schema({
  sessionsPerWeek: { type: Number },
  workingDays: [
    {
      day: { type: String, enum: DayEnum, required: true },
      morning: { type: Boolean, default: true },
      afternoon: { type: Boolean, default: true },
    },
  ],

  // References
  instructor: { type: Schema.Types.ObjectId, ref: "User", required: true },
})

schema.post("save", async (doc) => {
  await User.findByIdAndUpdate(doc.instructor, {
    $set: { planning: doc._id },
  })
})

const InstructorPlanning = model(
  "InstructorPlanning",
  schema,
  "instructor-plannings",
)

module.exports = InstructorPlanning
