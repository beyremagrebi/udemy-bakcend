const mongoose = require("mongoose")
const Schema = mongoose.Schema
const schema = new Schema({
  numeration: { type: String },
  status: {
    type: String,
  },
  purshes: [
    {
      _id: false,
      type: { type: String },
      description: { type: String },
      unitPriceHT: { type: Number },
      quantity: { type: Number, default: 1 },
      tva: { type: Number },
      discount: { type: Number },
      totalHT: { type: Number },
      totalTTC: { type: Number },
      startDate: { type: String },
      endDate: { type: String },
      typePayment: { type: String, required: true, default: "Espèce" },
      statusPayment: {
        type: String,
        enum: ["unpaid", "paid"],
        default: "unpaid",
      },
      datePayment: { type: String },
      transactionNumber: { type: String },
      chequeNumber: { type: String },
      dateChequeRecu: { type: String },
      versable: {
        type: String,
        enum: ["Versable", "Non versable"],
      },
      chequeGarantie: {
        type: Boolean,
      },
      noteCheque: { type: String },
    },
  ],
  currency: { type: String },
  transmitter: {
    name: { type: String },
    matriculeFiscal: { type: String },
    contact: { type: String },
    address: { type: String },
    country: { type: String },
    email: { type: String },
  },
  recipient: {
    id: { type: mongoose.Types.ObjectId, ref: 'User', default: null }, // implement-me in the controller... reference to the user
    role:{type:String},
    name: {type:String},
    responsableType:{type:String},
    address: {type:String},
    matriculeFiscal : {type:String},
    country: {type:String},
    phone: {type:String},
    email: {type:String},
    tvaNumber: {type:String},
    enterpriseNumber: {type:String}
  },
  introTxt: { type: String },
  imageUrl: { type: String },
  theme: {
    font: { type: String },
    color: { type: String }
  },
  showNoneTvaMsg: { type: Boolean },
  generalDiscount: { type: Number, default: 0 },
  total: [
    {
      _id: false,
      title: String,
      value: String,
    },
  ],
  // rib: {
  //   iban: String,
  //   bic: String,
  //   titulaire: String
  // },
  rib: {
    iban: { type: String },
    bic: { type: String },
    titulaire: { type: String },
    label: { type: String },
  },
  conditions: {
    paymentTerm: { type: String },
    modalityPayment:{type:String , default :"sans facilité",enum: ["sans facilité", "avec facilité"],},

    lateInterest: { type: String },
    closingTxt: { type: String },
  },
  footerTxt: {type : String},
  noneTvaTxt: {type :String},
  tds : {type : Number} ,
  stampDuty : {type : Number } ,
  quantite_type: {type: String},
  notes: { type: String },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  facilityId: { type: mongoose.Types.ObjectId, ref: "Facility" },
  enterpriseId: { type: mongoose.Types.ObjectId, ref: "Enterprise" },
}, { timestamps: true })
module.exports = mongoose.model(
  "Facture",
  schema,
  "factures",
  { strict: false },
)