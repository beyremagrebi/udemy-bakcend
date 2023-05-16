const mongoose = require("mongoose");

const matiereSchema = new mongoose.Schema({
  name: { type: String },
  coeff: { type: Number, default: 1},
  classes: [{type: mongoose.Types.ObjectId, ref: "Classe" }],
  enterpriseId: { type: mongoose.Types.ObjectId, ref: "Enterprise" }
});


module.exports = mongoose.model("Matiere", matiereSchema);