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
    type: String,
  }],
  subjectType: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "SubjectType",
  },
  topicsCount:{
    type: Number

  },
  meetCode: {
    type: String,
  },
});

module.exports = mongoose.model("Lesson", lessonSchema);
