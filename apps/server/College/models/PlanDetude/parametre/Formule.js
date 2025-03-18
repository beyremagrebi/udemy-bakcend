const mongoose = require("mongoose");

const formuleSchema = new mongoose.Schema({
  title: { type: String },
  formuleFinal: { type: String },
  scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
  formules: [
    {
      examType: { type: mongoose.Types.ObjectId, ref: "ExamTypeCollege" },
      pourcentage: { type: Number }
    }
  ]
});
const Formule = mongoose.model("FormuleCollege", formuleSchema, "formuleColleges", { strict: false });
module.exports = Formule;
