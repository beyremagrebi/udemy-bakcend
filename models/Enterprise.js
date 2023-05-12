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
  datePaiement: { type: String },
  dateProchainPaiment: { type: String },
  montant: { type: String },
  referenceFacture: { type: String },
  matriculeFiscal: { type: String },
  etat: { type: String },
  codePostal: { type: String },
  ville: { type: String },
  users: [{ type: mongoose.Types.ObjectId, ref: "User" }],
  name: { type: String },
  email: { type: String },
  phone: { type: String },
  description: { type: String, minlength: 10 },
  physiqualAddress: { type: String },
  logoUrl: { type: String },
  siteWeb: { type: String },
  datePaiement: { type: String },
  dateProchainPaiment: { type: String },
  montant: { type: String },
  referenceFacture: { type: String },
  matriculeFiscal: { type: String },
  etat: { type: String },
  codePostal: { type: String },
  ville: { type: String },
  users: [{ type: mongoose.Types.ObjectId, ref: "User" }],

  // services: { array of services }
});

module.exports = mongoose.model("Enterprise", enterpriseSchema);
