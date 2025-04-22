const mongoose = require("mongoose");
const DayEnum = require("../../../enums/DayEnum")

const emploiCentreSchema = new mongoose.Schema({
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  date: { type: Date, required: true },
  duration: { type: Number },
//   day: { type: String, enum: DayEnum },
  color: { type: String, enum: ["success", "info", "warning", "danger"] },
  instructor: { type: mongoose.Types.ObjectId, ref: "User" },
  subject: { type: mongoose.Types.ObjectId, ref: "SubjectCenter" },
  class : {type:mongoose.Types.ObjectId,ref:"ClasseCenter"},
  
});

const EmploiCentre = mongoose.model("EmploiCentre", emploiCentreSchema, "EmploiCentres", { strict: false });
module.exports = EmploiCentre;
