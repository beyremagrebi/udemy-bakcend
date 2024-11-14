const { Schema, model, default: mongoose } = require("mongoose")
const DayEnum = require("../../../enums/DayEnum")

const schema = new Schema({
  name: { type: String, required: true },
  isNightClasses: { type: Boolean, required: true, default: false },
  morning: {
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
  },
  afternoon: {
    startTime: { type: String },
    endTime: { type: String },
  },
  workingDays: [
    {
      day: { type: String, enum: DayEnum, required: true },
      morning: { type: Boolean, default: true },
      afternoon: { type: Boolean, default: true },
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
  ScholarityConfigId : {type: Schema.Types.ObjectId, ref:"ScholarityConfig"},
  MainPlanning : [{type: Schema.Types.ObjectId, ref:"MainPlannig"}],
})

const TimetableConfig = model("TimetableConfigFaculty", schema, "f-timetable-configs")

module.exports = TimetableConfig
