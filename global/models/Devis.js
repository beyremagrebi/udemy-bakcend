const mongoose = require("mongoose");


const devisSchema = new mongoose.Schema({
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
  conditions: {
    paymentTerm: String,
    paymentMethod: String,
    lateInterest: String,
    closingTxt: String,
    generalCondition: String,
    devisValidity: Number
  },
  footerTxt: String,
  noneTvaTxt: String,

  coordinates: {
    userLocation: { type: String }, // the location of the commercial when he created the devis
    userLongitude: { type: String }, // the longitude of the commercial when he created the devis (used to display the location on a map)
    userLatitude: { type: String }, // the latitude of the commercial when he created the devis (used to display the location on a map)
  },
  showSignBlock: Boolean,
  notes: String,
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  enterpriseId: { type: mongoose.Types.ObjectId, ref: 'Enterprise' }
}, { timestamps: true });



module.exports = mongoose.model('Devis', devisSchema, 'devis', { strict: false });