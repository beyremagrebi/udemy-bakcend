const mongoose = require("mongoose");

const departementSchema = new mongoose.Schema({
  name: { type: String,required:true , maxlength:50 },
  code:{type:String,unique:true},
  domaine:{type:mongoose.Types.ObjectId,ref:"Domaine"},
  facility: { type: mongoose.Types.ObjectId, ref: "Facility" },
  classes: [{ type: mongoose.Types.ObjectId, ref: "classe" }],
  salles: [{ type: mongoose.Types.ObjectId, ref: "salle" }],
  levels:[{type:mongoose.Types.ObjectId,ref:"Level"}],
  specialities: [{ type: mongoose.Types.ObjectId, ref: "speciality" }],
  subjects:[{ type: mongoose.Types.ObjectId, ref: "subject" }],
  modules:[{type: mongoose.Types.ObjectId, ref: "Subject"}]
});

const departementModel = mongoose.model("departement",
  departementSchema,
  "departements",
  { strict: false }
);
module.exports = departementModel;
