const mongoose = require("mongoose");


const devisSchema = new mongoose.Schema({
  // numeration: String,
  numeration:{ type: String },
  etat:{ type: String },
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
  currency: {type:String},
  transmitter: {
    name: {type:String},
    matriculeFiscal : {type:String},
    contact: {type:String},
    address: {type:String},
    country: {type:String},
    email: {type:String}
  },
  recipient: {
    id: { type: mongoose.Types.ObjectId, ref: 'User', default: null }, // implement-me in the controller... reference to the user
    name: {type:String},
    
    address: {type:String},
    matriculeFiscal : {type:String},
    country: {type:String},
    phone: {type:String},
    email: {type:String},
    tvaNumber: {type:String},
    enterpriseNumber: {type:String}
  },
  introTxt: {type:String},
  imageUrl: {type:String},
  theme: {
    font: { type: String },
    color: { type: String }
  },
  showNoneTvaMsg: {type:Boolean},
  generalDiscount: { type: Number, default: 0 },
  total: [
    {
      _id: false,
      title: String,
      value: String
    }
  ],

  conditions: {
    paymentTerm: {type:String},
    modalityPayment:{type:String , default :"sans facilité",enum: ["sans facilité", "avec facilité"],},
    lateInterest: {type:String},
    closingTxt: {type:String},
    generalCondition: { type: String},
    devisValidity: { type: Number}
  },
  
  footerTxt: {type : String},
  noneTvaTxt: {type :String},

  coordinates: {
    userLocation: { type: String }, // the location of the commercial when he created the devis
    userLongitude: { type: String }, // the longitude of the commercial when he created the devis (used to display the location on a map)
    userLatitude: { type: String }, // the latitude of the commercial when he created the devis (used to display the location on a map)
  },
  showSignBlock: { type: Boolean },
  tds : {type : Number} ,
  stampDuty : {type : Number } ,
  notes: { type: String },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  enterpriseId: { type: mongoose.Types.ObjectId, ref: 'Enterprise' },
  facilityId : { type: mongoose.Types.ObjectId, ref: 'Facility' }
}, { timestamps: true });



module.exports = mongoose.model('Devis', devisSchema, 'devis', { strict: false });