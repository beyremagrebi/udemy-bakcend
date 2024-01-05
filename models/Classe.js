const mongoose = require("mongoose");

const classeSchema = new mongoose.Schema({
  name: { type: String, required:true, maxlength:50 },
  code:{type:String,unique:true},
  type: { type: String }, // onsite or online
  students: [{ type: mongoose.Types.ObjectId, ref: "User" }],
  instructors: [{ type: mongoose.Types.ObjectId, ref: "User" }],
  classrooms: [{type: mongoose.Types.ObjectId, ref: "Salle" }],
  level:{type: mongoose.Types.ObjectId, ref: "Level"},
  facilityId:{type: mongoose.Types.ObjectId, ref: "Facility"},
  semester:{type:mongoose.Types.ObjectId,ref:"Semester"},
  abilityMaximum:{type:Number},
  year:{type:String},
  startDate:{type:Date},
  endDate:{type:Date},
  planings:[{type:mongoose.Types.ObjectId,ref:"Classe"}]
});

module.exports = mongoose.model("Classe", classeSchema, "classes", { strict: false });
