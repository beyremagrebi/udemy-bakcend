const mongoose = require("mongoose")

const AttendanceSchema = new mongoose.Schema({
  instructor: { type: mongoose.Types.ObjectId, ref: "User", required: true },
  classeId: {
    type: mongoose.Types.ObjectId,
    ref: "ClasseFaculty",
    required: true,
  },
  subjectId: {
    type: mongoose.Types.ObjectId,
    ref: "SubjectType",
    required: true,
  },
  sessionDate: { type: String, required: true },
  startDate: { type: String, required: true },
  endDate: { type: String, required: true },
  students: [
    {
      student: { type: mongoose.Types.ObjectId, ref: "User", required: true },
      presence: {
        type: String,
        enum: ["present", "absent"],
        required: true,
      },
      elimination: {
        type: Boolean,
        default: false,
        required: true,
      },
    },
  ],

  scholarityConfigId: {
    type: mongoose.Types.ObjectId,
    ref: "ScholarityConfig",
  },
})

const Attendance = mongoose.model(
  "AttendanceFaculty",
  AttendanceSchema,
  "AttendanceFaculties",
  { strict: false }
)
module.exports = Attendance
