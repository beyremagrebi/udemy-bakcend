const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const sessionSchema = new Schema({
  sessionName: { type: String, require: true },
  date: { type: String, require: true },
  day: { type: String, require: true },
  startTime: { type: String, require: true },
  endTime: { type: String, require: true },
  classroom: { type: mongoose.Types.ObjectId, ref: "SalleFaculty" },
  prof: { type: mongoose.Types.ObjectId, ref: "User" },
  class: { type: mongoose.Types.ObjectId, ref: "ClasseFaculty" },
  subjectType: { type: mongoose.Types.ObjectId, ref: "SubjectType" },
});

module.exports = mongoose.model("SessionFaculty", sessionSchema, "sessions", {
  strict: false,
});
