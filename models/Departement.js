const mongoose = require("mongoose");

const departementSchema = new mongoose.Schema({
  name: { type: String,required:true , maxlength:50 },
  enterprise: { type: mongoose.Types.ObjectId, ref: "Enterprise" },
  classes: [{ type: mongoose.Types.ObjectId, ref: "classe" }],
  salles: [{ type: mongoose.Types.ObjectId, ref: "salle" }],
  specialities: [{ type: mongoose.Types.ObjectId, ref: "speciality" }],
  subjects:[{ type: mongoose.Types.ObjectId, ref: "subject" }],
});

const departementModel = mongoose.model(
  "departement",
  departementSchema,
  "departements",
  { strict: false }
);
module.exports = departementModel;
