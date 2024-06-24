const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const factureSchema = new Schema({
  // numeration: String,
  // purshes: [
  //   {
  //     _id: false,
  //     type: { type: String },
  //     description: { type: String },
  //     unitPriceHT: { type: Number },
  //     quantity: { type: Number },
  //     tva: { type: Number },
  //     discount: { type: Number },
  //     totalHT: { type: Number },
  //     totalTTC: { type: Number },
   

      

  //   }
  // ],
  numeration:{ type: String },
  purshes: [
    {
      _id: false,
      type: { type: String },
      description: { type: String },
      unitPriceHT: { type: Number },
      quantity: { type: Number , default : 1},
      tva: { type: Number },
      discount: { type: Number },
      totalHT: { type: Number },
      totalTTC: { type: Number },
      startDate: { type: String},
      endDate: { type: String},

   
      typePayment: { type: String, required: true , default : 'Espèce'},
      statusPayment: { 
         type: String,
         enum: ["unpaid", "paid"],
         default:'unpaid'
      },  // unpaid or paid
      // amount: {type:Number }, //nes2lo 3leha Aziz
      datePayment: {type : String},
      transactionNumber: {type :String}, // in case: paymentMethod === 'Virement bancaire'
      chequeNumber: { type: String},      // in case: paymentMethod === 'Chèque'
      dateChequeRecu: { type: String},
      versable : {type : String ,
        enum: ["Versable", "Non versable"],
        // default : 'Versable'
      },
      chequeGarantie:{ 
        type: Boolean,
        // default :false
      },
      noteCheque: { type: String},
      // percentage: { type: Number}, //nes2lo 3leha Aziz

    }
  ],
  // currency: String,
  // transmitter: {
  //   name: String,
  //   contact: String,
  //   address: String,
  //   country: String,
  //   email: String
  // },
  currency: {type:String},
  transmitter: {
    name: {type:String},
    matriculeFiscal : {type:String},
    contact: {type:String},
    address: {type:String},
    country: {type:String},
    email: {type:String}
  },
  // recipient: {
  //   id: { type: mongoose.Types.ObjectId, ref: 'User', default: null }, // implement-me in the controller... reference to the user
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
  recipient: {
    id: { type: mongoose.Types.ObjectId, ref: 'User', default: null }, // implement-me in the controller... reference to the user
    name: {type:String},
    matriculeFiscal : {type:String},
    address: {type:String},
    country: {type:String},
    phone: {type:String},
    email: {type:String},
    tvaNumber: {type:String},
    activityCode: {type:String},
    enterpriseNumber: {type:String}
  },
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
  rib: {
    iban: String,
    bic: String,
    titulaire: String
  },
  // conditions: {
  //   paymentTerm: String,
  //   paymentMethod: String, // TO DELETE ( each amount chunk of payment have it's own payment method, so there is no one general payment method )
  //   lateInterest: String,
  //   closingTxt: String
  // },
  conditions: {
    paymentTerm: {type:String},
    modalityPayment:{type:String , default :"sans facilité",enum: ["sans facilité", "avec facilité"],},
    lateInterest: {type:String},
    closingTxt: {type:String},
  },
  // paymentDetails: [
  //   // payment can be through multiple slices so each payment slice can have different payment method (espèces, chèque-garantie, chèque-versable virement bancaire)
  //   {
  //     _id: false,
  //     type: { type: String, required: true ,},
  //     status: { type: String, default: 'unpaid' }, // unpaid or paid
  //     amount: Number,
  //     date: Date,
  //     transactionNumber: String, // in case: paymentMethod === 'Virement bancaire'
  //     attachedFile: String, // url of an attached file
       

  //     // in case: paymentMethod === 'Chèque'
  //     chequeNumber: { type: String, required: false },
  //     percentage: { type: Number, required: false },
  //     startDate: { type: Date, required: false },
  //     endDate: { type: Date, required: false }
  //   }
  // ],
//   footerTxt: String,
//   noneTvaTxt: String,

//   notes: { type: String },
//   createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
//   facilityId: { type: mongoose.Types.ObjectId, ref: 'Facility' },
//   enterpriseId: { type: mongoose.Types.ObjectId, ref: 'Enterprise' }
// }, { timestamps: true });

// module.exports = mongoose.model("Facture", factureSchema, "factures", { strict: false });
  // paymentDetails: [
  //   // payment can be through multiple slices so each payment slice can have different payment method (espèces, chèque-garantie, chèque-versable virement bancaire)
  //   {
  //     _id: false,
  //     type: { type: String, required: true , default : 'Espèce'},
  //     status: { 
  //        type: String,
  //        enum: ["unpaid", "paid"],
  //        default:'unpaid'
  //     },  // unpaid or paid
  //     // amount: {type:Number }, //nes2lo 3leha Aziz
  //     date: {type : String},
  //     transactionNumber: {type :String}, // in case: paymentMethod === 'Virement bancaire'
  //     // in case: paymentMethod === 'Chèque'
  //     chequeNumber: { type: String},
  //     chequeGarantie:{ type: Boolean , default :false },
  //     versable : {type : String ,
  //        enum: ["Versable", "Non versable"],
  //        default : 'Versable'
  //        },
  //     // percentage: { type: Number}, //nes2lo 3leha Aziz
  //     startDate: { type: String}, 
  //     // a disscuté Chéque dateFin o dateDebut
  //     endDate: { type: String}
  //   }
  // ],
  footerTxt: {type : String},
  noneTvaTxt: {type :String},

  notes: { type: String },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  facilityId: { type: mongoose.Types.ObjectId, ref: 'Facility' },
  enterpriseId: { type: mongoose.Types.ObjectId, ref: 'Enterprise' }
}, { timestamps: true });

module.exports = mongoose.model("Facture", factureSchema, "factures", { strict: false });