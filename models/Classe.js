const mongoose = require("mongoose");


const classeSchema = new mongoose.Schema({
  name: { type: String, },  
  students: [{ type: mongoose.Types.ObjectId, ref: "User" }],
  matiers: [{type: mongoose.Types.ObjectId, ref: "Matiere" }],
  enterpriseId: { type: mongoose.Types.ObjectId, ref: "Enterprise" }
});



module.exports = mongoose.model("Classe", classeSchema);