const mongoose = require("mongoose");

const subjectSchema = new mongoose.Schema({
  name: { type: String, required:true, maxlength:50 },
  code:{type:String,unique:true},
  coefficient: { type: Number, default: 1 },
  credit:{type:Number},
  facilityId:{ type: mongoose.Types.ObjectId, ref: "Facility" },
  level:{type:mongoose.Types.ObjectId,ref:"Level"},
  module: { type: mongoose.Types.ObjectId, ref: "module" },
  semester:{type:mongoose.Types.ObjectId,ref:"Semester"},
  usersAccess: {
    students: [{ type: mongoose.Types.ObjectId, ref: 'User' }],
    instructors: [{ type: mongoose.Types.ObjectId, ref: 'User' }],
  },
  lessons: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'lesson'
  }], // TODO : will be deleted or not ?
});

module.exports = mongoose.model("Subject", subjectSchema, "subjects", {
  strict: false,
});
