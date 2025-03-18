const mongoose = require('mongoose');

const timeTableExamSchema = new mongoose.Schema({
  level: { type: mongoose.Types.ObjectId, ref: "LevelAndFiliere" },
  sessions: [{ type: mongoose.Types.ObjectId, ref: "EmploiExam" }],
  scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
}, { timestamps: true },);

const TimeTableExam = mongoose.model('TimeTableExam', timeTableExamSchema);
module.exports = TimeTableExam;
