const mongoose = require("mongoose");

const semesterSchema = new mongoose.Schema({
  name: { type: String },
  code:{type:String,unique:true},
  startDate: { type: Date },
  endDate: { type: Date },
  levels:[{type:mongoose.Types.ObjectId,ref:"Level"}],
  classes:[{type:mongoose.Types.ObjectId,ref:"Classe"}],
  subjects:[{type:mongoose.Types.ObjectId,ref:"Subject"}],
  facility:{type:mongoose.Types.ObjectId,ref:"Facility"},
});

const Semester = mongoose.Model("Semester",semesterSchema);

module.exports = Semester;
