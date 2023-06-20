const mongoose = require("mongoose");

const classeSchema = new mongoose.Schema({
  name: { type: String },
  type: { type: String }, // onsite or online
  students: [{ type: mongoose.Types.ObjectId, ref: "User" }],
  instructors: [{ type: mongoose.Types.ObjectId, ref: "User" }],
  matiers: [{ type: mongoose.Types.ObjectId, ref: "Subject" }],
  classrooms: [{type: mongoose.Types.ObjectId, ref: "Salle" }],
  enterpriseId: { type: mongoose.Types.ObjectId, ref: "Enterprise" },
  specialitie: { type: mongoose.Types.ObjectId, ref: "speciality" },
  level:{type: mongoose.Types.ObjectId, ref: "Level"},
  abilityMaximum:{type:String},
  year:{type:String}
});

module.exports = mongoose.model("Classe", classeSchema, "classes", { strict: false });
