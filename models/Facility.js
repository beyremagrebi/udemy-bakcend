const mongoose = require("mongoose");

const facilitySchema = new mongoose.Schema({
  name: { type: String },
  type: {
    type: String,
    required: true,
    enum: [
      "cresh",
      "jardinDenfent",
      "ecolePrimaire",
      "college",
      "lycee",
      "faculty",
      "centreDeFormation",
    ],
  },
  users: [{ type: mongoose.Types.ObjectId, ref: "User" }],
  posts: [],
  files: [{ type: String }],
  //---------------------------------------------------------------Start Resource Management
  departements:[{type:mongoose.Types.ObjectId,ref:"Departement"}],
  classes:[{type:mongoose.Types.ObjectId,ref:"Classe"}],
  levels:[{type:mongoose.Types.ObjectId,ref:"Level"}],
  modules:[{type:mongoose.Types.ObjectId,ref:"Module"}],
  salles:[{type:mongoose.Types.ObjectId,ref:"Salle"}],
  specialities:[{type:mongoose.Types.ObjectId,ref:"Speciality"}],
  subjects:[{type:mongoose.Types.ObjectId,ref:"Subject"}],
  //--------------------------------------------------------------End Resource Management
  invoicesConfigId: { type: mongoose.Types.ObjectId, ref: 'InvoicesConfig' }, // to delete
  factureIds: [{ type: mongoose.Types.ObjectId, ref: 'Facture' }],
  inscriptionIds: [{ type: mongoose.Types.ObjectId, ref: 'Inscription' }],
  devisIds: [{ type: mongoose.Types.ObjectId, ref: 'Devis'}],
  enterpriseId:{type:mongoose.Types.ObjectId, ref:"Enterprise"}
});

const Facility = mongoose.model("Facility",facilitySchema,"facilities", { strict: false });

module.exports = Facility;
