const { Schema, model } = require("mongoose")
const DayEnum = require("./DayEnum")
const AvailabilityEnum = require("./AvailabilityEnum")

const schema = new Schema({
  startTime: { type: String, default: "08:00" },
  endTime: { type: String, default: "17:00" },
  workingDays: [
    {
      day: { type: String, enum: DayEnum, required: true },
      availability: {
        type: String,
        enum: [AvailabilityEnum.MORNING, AvailabilityEnum.AFTERNOON, null],
      },
      isOff: { type: Boolean, default: false },
    },
  ],
  pauseList: {
    type: Array, default: [
      { start: "10:00", end: "10:05" },
      { start: "11:35", end: "12:15" },
      { start: "13:45", end: "13:50" },
      { start: "15:20", end: "15:25" },
    ],
  },
  sessionDurationInMin: { type: Number, default: 60 },
})

const TimetableConfig = model("TimetableConfig", schema)

module.exports = TimetableConfig
