const mongoose = require("mongoose");

const meetSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  users: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    }
  ],
  instructorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Instructor",
  },
  classes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "ClasseCenter",
  }],
});

const Meet = mongoose.model("Meet", meetSchema);
module.exports = Meet;

