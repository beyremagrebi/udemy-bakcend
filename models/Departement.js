const mongoose = require("mongoose");

const departementSchema = new mongoose.Schema({
  name: { type: String,required:true , maxlength:50 },
  code:{type:String,unique:true},
  domaine:{type:mongoose.Types.ObjectId,ref:"Domaine"},
  facility: { type: mongoose.Types.ObjectId, ref: "Facility" },
  specialities: [{ type: mongoose.Types.ObjectId, ref: "speciality" }],
});

const departementModel = mongoose.model("departement",
  departementSchema,
  "departements",
  { strict: false }
);
module.exports = departementModel;
