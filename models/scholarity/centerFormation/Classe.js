const mongoose = require("mongoose");

const classeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  startDate: { type: String },
  endDate: { type: String },
  scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
  instructors: [{ type: mongoose.Types.ObjectId, ref: "User" }],
  students: [{ type: mongoose.Types.ObjectId, ref: "User" }],
  subjects: [{ type: mongoose.Types.ObjectId, ref: "Subject" }],
});

const Classe = mongoose.model(
  "ClasseCenter",
  classeSchema,
  "classeCenters",
  { strict: false }
);
module.exports = Classe;