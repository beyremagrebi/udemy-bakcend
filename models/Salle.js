const mongoose = require("mongoose");

const salleSchema = new mongoose.Schema({
  name: { type: String },
  type: { type: String, enum: ["presentiel", "virtuelle"] },
  blocName: { type: String },
  departement: { type: mongoose.Types.ObjectId, ref: "departement" },
  classes: [{ type: mongoose.Types.ObjectId, ref: "Classe" }],
  facilityId:{ type: mongoose.Types.ObjectId, ref: "Facility" },
});

const salleModel = mongoose.model("salle", salleSchema, "salles", {
  strict: false,
});
module.exports = salleModel;
