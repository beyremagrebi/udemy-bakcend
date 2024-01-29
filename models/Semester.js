const mongoose = require("mongoose");

const semesterSchema = new mongoose.Schema({
  name: { type: String },
  code:{type:String,unique:true},
  startDate: { type: Date },
  endDate: { type: Date },
  level:{type:mongoose.Types.ObjectId,ref:"Level"},
  classes:[{type:mongoose.Types.ObjectId,ref:"Classe"}],
  subjects:[{type:mongoose.Types.ObjectId,ref:"Subject"}],
  modules:[{type:mongoose.Types.ObjectId,ref:"module"}],
  facility:{type:mongoose.Types.ObjectId,ref:"Facility"},
  period:{type:mongoose.Types.ObjectId,ref:"Period"}
},
{timestamps:true}
);

const Semester = mongoose.model("Semester",semesterSchema,"semesters",{strict:false});

module.exports = Semester;
