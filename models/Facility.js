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
  phone: { type: String},
  secondaryPhone: { type: String },
  description: { type: String, maxlength: 251 },
  physiqualAddress: { type: String },
  logoUrl: {
    type: String,
    default: "default-enterprise-icon.jpg",
  },
  siteWeb: { type: String },
  paymentDate: { type: String }, // datePaiement
  nextPaymentDate: { type: String }, // dateProchainPaiment
  montant: { type: String },
  billReference: { type: String }, // referenceFacture
  active: { type: Boolean }, // active or not
  paymentState: { type: String, default: "pending" }, // pending - paid - unpaid
  postCode: { type: String },
  country: { type: String },
  city: { type: String },
  // classes:[{type:mongoose.Types.ObjectId,ref:"Classe"}],
  comment: { type: String },
  enterpriseAdmin: { type: mongoose.Types.ObjectId, ref: "User" }, // refrence to the company-admin id
  serialNumber:{type: String,required: true,unique: true,minlength: 5,maxlength: 20},
  users: [{ type: mongoose.Types.ObjectId, ref: "User" }],
  posts: [],
  addedBy: { type: mongoose.Types.ObjectId, ref: "User" }, // the id of the `commercial` that add this enterprise
  files: [{ type: String }],
  //---------------------------------------------------------------Start Resource Management
  
  scholarityConfigId: { type: mongoose.Types.ObjectId, ref: 'ScholarityConfig' },

  domaines:[{type:mongoose.Types.ObjectId,ref:"Domaine"}],
  departements:[{type:mongoose.Types.ObjectId,ref:"departement"}],
  classes:[{type:mongoose.Types.ObjectId,ref:"Classe"}],
  levels:[{type:mongoose.Types.ObjectId,ref:"Level"}],
  modules:[{type:mongoose.Types.ObjectId,ref:"Module"}],
  salles:[{type:mongoose.Types.ObjectId,ref:"Salle"}],
  specialities:[{type:mongoose.Types.ObjectId,ref:"speciality"}],
  subjects:[{type:mongoose.Types.ObjectId,ref:"Subject"}],
  semesters:[{type:mongoose.Types.ObjectId,ref:"Semester"}],
  periods:[{type:mongoose.Types.ObjectId,ref:"Period"}],
  planings:[{type:mongoose.Types.ObjectId,ref:"Planing"}],
  //--------------------------------------------------------------End Resource Management
  invoicesConfigId: { type: mongoose.Types.ObjectId, ref: 'InvoicesConfig' }, // to delete
  factureIds: [{ type: mongoose.Types.ObjectId, ref: 'Facture' }],
  inscriptionIds: [{ type: mongoose.Types.ObjectId, ref: 'Inscription' }],
  devisIds: [{ type: mongoose.Types.ObjectId, ref: 'Devis'}],
  enterpriseId:{type:mongoose.Types.ObjectId, ref:"Enterprise"}
});

const Facility = mongoose.model("Facility",facilitySchema,"facilities", { strict: false });

module.exports = Facility;
