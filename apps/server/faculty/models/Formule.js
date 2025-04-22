const mongoose = require("mongoose");

const formuleSchema = new mongoose.Schema({
  formation: { type: mongoose.Schema.ObjectId, ref: "Formation" },
  title: { type: String },
  formuleFinal: { type: String },
  scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
  subjects: [{ type: mongoose.Types.ObjectId, ref: "SubjectFaculty" }],
  formules: [
    {
      examType: { type: mongoose.Types.ObjectId, ref: "ExamTypeFaculty" },
      pourcentage: { type: Number }
    }
  ]
   
});
const Formule = mongoose.model("FormuleFaculty", formuleSchema, "formuleFaculties", { strict: false });
module.exports = Formule;
