const mongoose = require("mongoose");


const devisSchema = new mongoose.Schema({
  // numeration: String,
  numeration:{ type: String },
  etat:{ type: String, enum:["Signé", "Refusé"] },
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
  // currency: String,
  // transmitter: {
  //   name: String,
  //   contact: String,
  //   address: String,
  //   country: String,
  //   email: String
  // },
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
  // recipient: {
  //   name: String,
  //   address: String,
  //   country: String,
  //   phone: String,
  //   webSite: String,
  //   email: String,
  //   tvaNumber: String,
  //   activityCode: String,
  //   enterpriseNumber: String
  // },
  // introTxt: String,
  // imageUrl: String,
  // showNoneTvaMsg: Boolean,
  introTxt: {type:String},
  imageUrl: {type:String},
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
  // conditions: {
  //   paymentTerm: String,
  //   paymentMethod: String,
  //   lateInterest: String,
  //   closingTxt: String,
  //   generalCondition: String,
  //   devisValidity: Number
  // },
  footerTxt: {type : String},
  noneTvaTxt: {type :String},

  // footerTxt: String,
  // noneTvaTxt: String,

  coordinates: {
    userLocation: { type: String }, // the location of the commercial when he created the devis
    userLongitude: { type: String }, // the longitude of the commercial when he created the devis (used to display the location on a map)
    userLatitude: { type: String }, // the latitude of the commercial when he created the devis (used to display the location on a map)
  },
  // showSignBlock: Boolean,
  // notes: String,
  showSignBlock: { type: Boolean },
  notes: { type: String },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  enterpriseId: { type: mongoose.Types.ObjectId, ref: 'Enterprise' }
}, { timestamps: true });



module.exports = mongoose.model('Devis', devisSchema, 'devis', { strict: false });