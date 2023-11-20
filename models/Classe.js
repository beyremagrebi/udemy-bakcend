const mongoose = require("mongoose");

const classeSchema = new mongoose.Schema({
  name: { type: String, required:true, maxlength:50 },
  type: { type: String }, // onsite or online
  students: [{ type: mongoose.Types.ObjectId, ref: "User" }],
  instructors: [{ type: mongoose.Types.ObjectId, ref: "User" }],
  matiers: [{ type: mongoose.Types.ObjectId, ref: "Subject" }],
  classrooms: [{type: mongoose.Types.ObjectId, ref: "Salle" }],
  departementId: { type: mongoose.Types.ObjectId, ref: "departement" },
  specialitie: { type: mongoose.Types.ObjectId, ref: "speciality" },
  level:{type: mongoose.Types.ObjectId, ref: "Level"},
  facilityId:{type: mongoose.Types.ObjectId, ref: "Facility"},
  abilityMaximum:{type:String},
  year:{type:String},
  startDate:{type:String},
  endDate:{type:String},
});

module.exports = mongoose.model("Classe", classeSchema, "classes", { strict: false });
