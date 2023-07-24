const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const invoicesConfigSchema = new Schema({

  general: {
    country: { type: String, required: true }, // default country
    devis: { type: String, required: true }, // default devis $, £, DT...
    tva: { type: Number }, // tva default value, it should be one of tva array field values
    articleType: { type: String }, // default article type , it should be chosen from one of articleTypes array field values
    tvaApplication: { type: Boolean, default: false }, // apply tva by default or not
    noneTvaENText : { type: String }, // english text to show by default if tva is not applied
    noneTvaFRText : { type: String }, // french text to show by default if tva is not applied
    paymentTerm : { type: String }, //  default term of payment - (condition de reglement) in french, it should be chosen from one of paymentTerms array field values
    paymentMethod: { type: String }, // default method of payment - (mode de reglement) in french, it should be chosen from one of paymentMethods array field values
    lateInterest : { type: Number }, // default late interest - (interet de retard) in french, it should be chosen from one of lateInterests array field values
  },

  tva: [{ name: {type: String}, value: {type: Number} }],
  stampDuty: [{ name: {type: String}, value: {type: Number} }], // stamp duty - (droit de timbre) in french
  tds: [{ name: {type: String}, value: {type: Number} }], // deduction of tax at source or tax deducted at source - (retenu a la source) in french
  paymentTerms: [{ type: String }], // terms of payment - (condition de reglement) in french
  paymentMethods: [{ type: String }], // methods of payment - (mode de reglement) in french
  lateInterests: [{ type: Number }], // late interest - (interet de retard) in french
  articleTypes: [{ type: String }], // ( type d'article ) in french
  bankAccounts: [{
    iban: { type: String, require: true },
    bic: { type: String, require: true },
    titulaire: { type: String, require: true },
    label: { type: String, require: true }
  }],

  numbering: {
    format: { type: String, default: '<doc><aa><cmp>' },
    minCmpDigits: { type: Number, default: 5 }, // the minimum digits length to represent the cmp value if minCmpDigits > cmp.length add (minCmpDigits - cmp.length) leading zeros in the front of cmp value
    devisCmpStart: { type: Number, default: 1 }, // it's restricted to update it if devisCounter field is greater then zero
    factureCmpStart: { type: Number, default: 1 }, // it's restricted to update it if factureCounter field is greater then zero
    bonCommandeCmpStart: { type: Number, default: 1 }, // it's restricted to update it if bonCommandeCounter field is greater then zero

    counterYear: { type: Number, default: () => (new Date().getFullYear()) }, // the year of counting it's essentiel to decide wether we will need to reset the counters or not...
    // if the current year !== counter year then we should reset the invoices counters and update the counterYear
    devisCounter: { type: Number, default: 0 },
    factureCounter: { type: Number, default: 0 },
    bonCommandeCounter: { type: Number, default: 0 },
  },

  theme: {
    logoUrl: String,
    font: String,
    color: { type: String, default: "#000000" }
  },

  facturePreferences: {
    showMyName: { type: Boolean, default: true },
    introTxtEN: String,
    closingTxtEN: String,
    footerEN: String,
    introTxtFR: String,
    closingTxtFR: String,
    footerFR: String
  },

  bonCommandePreferences: {
    showMyName: { type: Boolean, default: true },
    introTxtEN: String,
    closingTxtEN: String,
    footerEN: String,
    introTxtFR: String,
    closingTxtFR: String,
    footerFR: String
  },
  
  devisPreferences: {
    showMyName: { type: Boolean, default: true },
    showSignBloc: { type: Boolean, default: false },
    introTxtEN: String,
    closingTxtEN: String,
    footerEN: String,
    introTxtFR: String,
    closingTxtFR: String,
    footerFR: String,
    saleTermsEN: String,
    saleTermsFR: String,
  },

  enterpriseId: { type: mongoose.Types.ObjectId, ref: 'Enterprise' }
}, { timestamps: true });

module.exports = mongoose.model("InvoicesConfig", invoicesConfigSchema, "invoicesconfigs", { strict: false });