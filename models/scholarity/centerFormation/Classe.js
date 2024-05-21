const mongoose = require("mongoose");

const classeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  instructors: [{ type: mongoose.Types.ObjectId, ref: "User" }],
  subjects: [{ type: mongoose.Types.ObjectId, ref: "Subject" }],
});

const Subject = mongoose.model(
  "ClasseCenter",
  classeSchemaSchema,
  "classeCenters",
  { strict: false }
);
module.exports = Classe;