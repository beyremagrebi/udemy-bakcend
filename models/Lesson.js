const mongoose = require("mongoose");

const lessonSchema = mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
  },
  studyMaterials: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "StudyMaterial",
  }],
  subjectType: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "SubjectType",
  },
  meetCode: {
    type: String,
  },
});

module.exports = mongoose.model("Lesson", lessonSchema);
