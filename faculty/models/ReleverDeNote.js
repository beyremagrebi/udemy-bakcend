const mongoose = require("mongoose");

const releverDeNoteSchema = new mongoose.Schema({
  title: { type: String },
  parcour: {
    type: mongoose.Types.ObjectId, ref: "Parcours"
  },
  scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
  periode: { type: mongoose.Types.ObjectId, ref: "PeriodFaculty" },
  sousPeriode: { type: mongoose.Types.ObjectId, ref: "SousPeriode" },
  creditAcquisGeneral: { type: Number },
  moyeneGenerale: [
    {
      _id: false,
      userId: { type: mongoose.Types.ObjectId, ref: "User" },
      moyenne: { type: Number },
      admission: { type: String },
      mention: { type: String },
    }
  ],
  moyeneModuleGeneral: [
    {
      _id: false,
      moduleId: { type: mongoose.Types.ObjectId, ref: "Module" },
      userId: { type: mongoose.Types.ObjectId, ref: "User" },
      moyenneModule: { type: Number },
      creditAcquis: { type: Number }
    }
  ],
  moyenes: [
    {
      type: mongoose.Types.ObjectId, ref: "MoyeneFaculty"
    }
  ]
});

const ReleverDeNote = mongoose.model("ReleverDeNoteFaculty", releverDeNoteSchema, "releverDeNoteFaculties", { strict: false });
module.exports = ReleverDeNote;
