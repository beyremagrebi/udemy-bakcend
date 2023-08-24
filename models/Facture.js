const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const factureSchema = new Schema({
  numeration: String,
  purshes: [
    {
      _id: false,
      type: { type: String },
      description: { type: String },
      unitPriceHT: { type: Number },
      quantity: { type: Number },
      tva: { type: Number },
      discount: { type: Number },
      totalHT: { type: Number },
      totalTTC: { type: Number },
    }
  ],
  currency: String,
  transmitter: {
    name: String,
    contact: String,
    address: String,
    country: String,
    email: String
  },
  recipient: {
    name: String,
    address: String,
    country: String,
    phone: String,
    webSite: String,
    email: String,
    tvaNumber: String,
    activityCode: String,
    enterpriseNumber: String
  },
  introTxt: String,
  imageUrl: String,
  showNoneTvaMsg: Boolean,
  generalDiscount: { type: Number, default: 0 },
  total: [
    {
      _id: false,
      title: String,
      value: String
    }
  ],
  rib: {
    iban: String,
    bic: String,
    titulaire: String
  },
  conditions: {
    paymentTerm: String,
    paymentMethod: String,
    lateInterest: String,
    closingTxt: String
  },
  paymentDetail: {
    amount: Number,
    date: Date, // should change to date type...
    transactionNumber: String, // in case: paymentMethod === 'Virement bancaire'
    attachedFile: String, // url of an attached file

    // in case: paymentMethod === 'Chèque'
    type: { type: String, required: false },
    chequeNumber: { type: String, required: false },
    percentage: { type: Number, required: false },
    startDate: { type: Date, required: false },
    endDate: { type: Date, required: false }
  },
  footerTxt: String,
  noneTvaTxt: String,

  notes: { type: String },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  facilityId: { type: mongoose.Types.ObjectId, ref: 'Facility' },
  enterpriseId: { type: mongoose.Types.ObjectId, ref: 'Enterprise' }
}, { timestamps: true });

module.exports = mongoose.model("Facture", factureSchema, "factures", { strict: false });