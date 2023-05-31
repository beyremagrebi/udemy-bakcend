const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const enterpriseSchema = new Schema({
  name: { type: String },
  email: { type: String },
  phone: { type: String },
  description: { type: String, minlength: 10 },
  physiqualAddress: { type: String },
  logoUrl: { type: String, default: 'https://www.proservices-training-company.com/wp-content/uploads/2022/12/800x800-white1.webp' },
  siteWeb: { type: String },
  paymentDate: { type: String }, // datePaiement
  nextPaymentDate: { type: String }, // dateProchainPaiment
  montant: { type: String },
  billReference: { type: String }, // referenceFacture
  serialNumber: { type: String, unique: true }, // matriculeFiscal
  active: { type: Boolean }, // active or not
  paymentState: { type: String }, // pending - paid - unpaid
  postCode: { type: String },
  city: { type: String },
  enterpriseAdmin: { type: mongoose.Types.ObjectId, ref: "User" },
  departements: [{ type: mongoose.Types.ObjectId, ref: "Departement" }],
  users: [{ type: mongoose.Types.ObjectId, ref: "User" }],
  posts: [{ type: mongoose.Types.ObjectId, ref: "Post" }],

  // services: { array of services }
});

module.exports = mongoose.model("Enterprise", enterpriseSchema);
