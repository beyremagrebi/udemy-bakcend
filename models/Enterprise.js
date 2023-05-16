const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const enterpriseSchema = new Schema({
  name: { type: String },
  email: { type: String },
  phone: { type: String },
  description: { type: String, minlength: 10 },
  physiqualAddress: { type: String },
  logoUrl: { type: String },
  siteWeb: { type: String },
  datePaiement: { type: String }, // paymentDate
  dateProchainPaiment: { type: String }, // nextPaymentDate
  montant: { type: String },
  referenceFacture: { type: String }, // billReference
  matriculeFiscal: { type: String, unique: true }, // serialNumber
  etat: { type: Boolean }, // payed or not
  paymentState: { type: String }, // pending - paid - unpaid
  codePostal: { type: String },
  ville: { type: String },
  users: [{ type: mongoose.Types.ObjectId, ref: "User" }],
  posts: [{ type: mongoose.Types.ObjectId, ref: "Post" }],

  // services: { array of services }
});

module.exports = mongoose.model("Enterprise", enterpriseSchema);
