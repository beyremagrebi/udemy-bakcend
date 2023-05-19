const mongoose = require("mongoose");

const matiereSchema = new mongoose.Schema({
  name: { type: String },
  coeff: { type: Number, default: 1 },
  status: { type: Boolean }, // active or not...
  instructors: [{ type: mongoose.Types.ObjectId, ref: "User" }],
  classes: [{type: mongoose.Types.ObjectId, ref: "Classe" }], // throw the classes we can retrive the list of students they stady this `matiere`
  enterpriseId: { type: mongoose.Types.ObjectId, ref: "Enterprise" }
});


module.exports = mongoose.model("Matiere", matiereSchema);