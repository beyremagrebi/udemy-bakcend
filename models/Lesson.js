const mongoose = require("mongoose");

const lessonSchema = mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
  },
  support: [
    {
      type: String,
    },
  ],
  subjectType: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "SubjectType",
  },
  meetCode: {
    type: String,
  },
});
module.exports = mongoose.model("lesson", lessonSchema, "lessons", {
  strict: false,
});
