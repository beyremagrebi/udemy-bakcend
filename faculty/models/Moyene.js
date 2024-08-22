const mongoose = require("mongoose");

const moyeneSchema = new mongoose.Schema({
  subjectId: { type: mongoose.Types.ObjectId, ref: "SubjectFaculty" },
  notes: [{
    _id:false,
    examType: { type: mongoose.Types.ObjectId, ref: "ExamTypeFaculty" },
    note: { type: Number },
  }], 
  studentId: { type: mongoose.Types.ObjectId, ref: "User" },
  moyeneGenerale: { type: Number },
});

const Moyenne = mongoose.model("MoyeneFaculty", moyeneSchema, "moyeneFaculties", { strict: false });
module.exports = Moyenne
