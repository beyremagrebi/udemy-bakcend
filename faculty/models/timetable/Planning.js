const { Schema, model } = require("mongoose")
const DayEnum = require("./DayEnum")
const AvailabilityEnum = require("./AvailabilityEnum")
const User = require("../../../global/models/User")

const schema = new Schema({
  sessionsPerWeek: { type: Number },
  workingTime: [
    {
      day: { type: String, enum: DayEnum, required: true },
      availability: {
        type: String,
        enum: [AvailabilityEnum.MORNING, AvailabilityEnum.AFTERNOON, null],
      },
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
