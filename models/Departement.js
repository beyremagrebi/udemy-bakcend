const mongoose = require("mongoose");

const departementSchema = new mongoose.Schema({
  name: { type: String },
  classes: [{ type: mongoose.Types.ObjectId, ref: "classe" }],
  salles: [{ type: mongoose.Types.ObjectId, ref: "salle" }],
  specialities: [{ type: mongoose.Types.ObjectId, ref: "speciality" }],
});

const departementModel = mongoose.model(
  "departement",
  departementSchema,
  "departements",
  { strict: false }
);
module.exports = departementModel;
