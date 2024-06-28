const mongoose = require("mongoose");

const meetSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  instructorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Instructor",
  },
  classeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "ClasseCenter",
  },
});

const Meet = mongoose.model("Meet", meetSchema);
module.exports = Meet;

