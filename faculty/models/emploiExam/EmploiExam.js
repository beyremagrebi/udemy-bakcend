const mongoose = require("mongoose");
const DayEnum = require("../../../enums/DayEnum")

const emploiExamSchema = new mongoose.Schema({
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  date: { type: Date, required: true },
  duration: { type: Number },
  day: { type: String, enum: DayEnum },
  color: { type: String, enum: ["success", "info", "warning", "danger"] },
  instructor: { type: mongoose.Types.ObjectId, ref: "User" },
  subject: { type: mongoose.Types.ObjectId, ref: "SubjectFaculty" },
  bloc: { type: mongoose.Types.ObjectId, ref: "BlocFaculty" },
  room: { type: mongoose.Types.ObjectId, ref: "SalleFaculty" },
});

const EmploiExam = mongoose.model("EmploiExam", emploiExamSchema, "emploiExams", { strict: false });
module.exports = EmploiExam;
