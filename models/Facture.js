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
    id: { type: mongoose.Types.ObjectId, ref: 'User', default: null }, // implement-me in the controller... reference to the user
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
    paymentMethod: String, // TO DELETE ( each amount chunk of payment have it's own payment method, so there is no one general payment method )
    lateInterest: String,
    closingTxt: String
  },
  paymentDetails: [
    // payment can be through multiple slices so each payment slice can have different payment method (espèces, chèque-garantie, chèque-versable virement bancaire)
    {
      _id: false,
      type: { type: String, required: true },
      status: { type: String, default: 'unpaid' }, // unpaid or paid
      amount: Number,
      date: Date,
      transactionNumber: String, // in case: paymentMethod === 'Virement bancaire'
      attachedFile: String, // url of an attached file


      // in case: paymentMethod === 'Chèque'
      chequeNumber: { type: String, required: false },
      percentage: { type: Number, required: false },
      startDate: { type: Date, required: false },
      endDate: { type: Date, required: false }
    }
  ],
  footerTxt: String,
  noneTvaTxt: String,

  notes: { type: String },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  facilityId: { type: mongoose.Types.ObjectId, ref: 'Facility' },
  enterpriseId: { type: mongoose.Types.ObjectId, ref: 'Enterprise' }
}, { timestamps: true });

module.exports = mongoose.model("Facture", factureSchema, "factures", { strict: false });