const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const enterpriseSchema = new Schema({
  name: { type: String, required: true, minlength: 2, maxlength: 30, unique: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  secondaryPhone: { type: String },
  description: { type: String, maxlength: 251 },
  physiqualAddress: { type: String },
  logoUrl: {
    type: String,
    default: "default-enterprise-icon.jpg",
  },
  type: [{
    type: String,
    enum: [
      "cresh",
      "jardinDenfent",
      "ecolePrimaire",
      "college",
      "lycee",
      "faculty",
      "centreDeFormation",
    ],
    required: true
  }],
  siteWeb: { type: String },
  paymentDate: { type: String }, // datePaiement
  nextPaymentDate: { type: String }, // dateProchainPaiment
  montant: { type: String },
  billReference: { type: String }, // referenceFacture
  serialNumber: {
    type: String,
    required: true,
    unique: true,
    minlength: 5,
    maxlength: 20,
  }, // matriculeFiscal
  active: { type: Boolean }, // active or not
  paymentState: { type: String, default: "enAttente" }, // pending - paid - unpaid
  postCode: { type: String },
  country: { type: String },
  city: { type: String },
  classes: [{ type: mongoose.Types.ObjectId, ref: "Classe" }],
  comment: { type: String },
  enterpriseAdmin: { type: mongoose.Types.ObjectId, ref: "User" }, // refrence to the company-admin id
  departements: [{ type: mongoose.Types.ObjectId, ref: "Departement" }],
  users: [{ type: mongoose.Types.ObjectId, ref: "User" }],
  posts: [],
  addedBy: { type: mongoose.Types.ObjectId, ref: "User" }, // the id of the `commercial` that add this enterprise
  speciality: [{ type: mongoose.Types.ObjectId, ref: "speciality" }],
  files: [{ type: String }],
  invoicesConfigId: { type: mongoose.Types.ObjectId, ref: 'InvoicesConfig' },
  licenceId: { type: mongoose.Types.ObjectId, ref: 'licence' },
  facilities: [{ type: mongoose.Types.ObjectId, ref: "Facility" }]
}, { timestamps: true });

module.exports = mongoose.model("Enterprise", enterpriseSchema, "enterprises", {
  strict: false,
});
