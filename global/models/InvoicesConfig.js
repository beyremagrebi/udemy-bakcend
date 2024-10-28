const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const invoicesConfigSchema = new Schema({

  // 0 - general
  general: {
    country: { type: String, required: true, default: 'Tunisia' }, // default country
    devis: { type: String, required: true, default: 'DT' }, // default devis $, £, DT...
    tva: { type: String, default: null }, // tva default value (store the name of the default tva) default is null indicate that no tva applied by default
    // articleType: { type: String, default: 'Inscription' }, // default article type , it should be chosen from one of articleTypes array field values
    tvaApplication: { type: Boolean, default: false }, // apply tva by default or not
    noneTvaENText : { type: String, default: 'Reverse charge VAT' }, // english text to show by default if tva is not applied
    noneTvaFRText : { type: String, default: 'TVA non applicable, art. 293 B du CGI' }, // french text to show by default if tva is not applied
    paymentTerm : { type: String, default: '30 jours fin de mois' }, //  default term of payment - (condition de règlement) in french, it should be chosen from one of paymentTerms array field values
    modalityPayment: { type: String, default : "sans facilité"},
    paymentMethod: { type: String, default: 'Prélèvement' }, // default method of payment - (mode de règlement) in french, it should be chosen from one of paymentMethods array field values
    lateInterest : { description: { type: String, default: 'Pas d\'intérêts de retard' }, value: {type: Number, default: 0} }, // default late interest - (interet de retard) in french, it can be chosen from one of lateInterests array field values or any personalized values
  },
  // 1 tva
  tva: [{ _id: false, name: {type: String, maxLength: 50}, value: {type: Number} }], // needs - guard : no duplicate names
  // 2 stamp duty - (droit de timbre) in french
  stampDuty: [{ _id: false, name: {type: String, maxLength: 50}, value: {type: Number} }],
  // 3 deduction of tax at source or tax deducted at source - (retenu a la source) in french
  tds: [{ _id: false, name: {type: String, maxLength: 50}, value: {type: Number} }],
  // 4 terms of payment - (condition de reglement) in french
  paymentTerms: {
    type: [{ type: String, maxLength: 1000 }],
    default: ['À réception', 'Fin de mois', '10 jours', '30 jours', '30 jours fin de mois', '45 jours', '45 jours fin de mois', '60 jours', '60 jours fin de mois', '90 jours', '90 jours fin de mois', '120 jours']  
  },
  modalityPayments: {
    type: [{ type: String, maxLength: 100 }],
    default: ["sans facilité", "avec facilité"]
  },
  // 5 methods of payment - (mode de reglement) in french
  paymentMethods: {
    type: [{ type: String, maxLength: 100 }],
    default: ['Espèce', 'Chèque', 'Virement bancaire']
    // default: ['Non spécifié', 'Espèces', 'Chèque', 'Virement bancaire', 'Carte bancaire', 'PayPal', 'Prélèvement', 'Letter de change', 'Lettre de change relevé', 'Lettre de change sans acceptation', 'Billet à ordre']
  },
  // 6 late interest - (interet de retard) in french
  lateInterests: {
    type: [{ _id: false, description: {type: String, maxLength: 50}, value: Number }],
    default: [
      { description: 'Pas d\'intérêts de retard', value: 0},
      { description: '1% par mois', value: 1 },
      { description: '1.5% par mois', value: 1.5 },
      { description: '2% par mois', value: 2 },
      { description: 'Taux d\'intérêt légal en vigueur', value: 5 },
    ]
  },

  //7 (quantité type (personne, Homme/Jour, etc))
  quantityTypes: {
    type: [{ type: String, maxLength: 100 }],
    default: ['Personne', 'H/J']
  },
  // 8 ( type d'article ) in french
  articleTypes: {
    type: [{ type: String, maxLength: 100 }],
    default: ['Inscription']
  },
  // 9 compte bancaires
  bankAccounts: [{
    _id: false,
    iban: { type: String, maxLength: 50, require: true },
    bic: { type: String, maxLength: 50, require: true },
    titulaire: { type: String, maxLength: 50, require: true },
    label: { type: String, maxLength: 50, require: true }
  }],
  // 10 numérotation
  numbering: {
    format: { type: String, default: '<doc><aa><cmp>' },
    minCmpDigits: { type: Number, default: 5, min: 1, max: 14 }, // the minimum digits length to represent the cmp value if minCmpDigits > cmp.length add (minCmpDigits - cmp.length) leading zeros in the front of cmp value
    devisCmpStart: { type: Number, default: 1, min: 1, max: 32000 }, // it's restricted to update it if devisCounter field is greater then zero
    factureCmpStart: { type: Number, default: 1, min: 1, max: 32000 }, // it's restricted to update it if factureCounter field is greater then zero
    bonCommandeCmpStart: { type: Number, default: 1, min: 1, max: 32000 }, // it's restricted to update it if bonCommandeCounter field is greater then zero
    inscriptionCmpStart: { type: Number, default: 1, min: 1, max: 32000 }, // it's restricted to update if inscriptionCounter field is greater then zero

    /* 
    * the year of counting it's essentiel to decide wether we will need to reset the counters or not...
    * if the current year > counterYear then we should reset the invoices counters and update the counterYear
    */
    counterYear: { type: Number, default: () => (new Date().getFullYear()) },
    devisCounter: { type: Number, default: 0 },
    factureCounter: { type: Number, default: 0 },
    bonCommandeCounter: { type: Number, default: 0 },
    inscriptionCounter: { type: Number, default: 0 }
  },
  // 11 theme 
  theme: {
    font: { type: String, default: 'Lato' },
    color: { type: String, default: '#000000' }
  },
  // 12 préférence facture
  facturePreferences: {
    showMyName: { type: Boolean, default: true },
    introTxtEN: { type: String,  maxLength: 1200, default: '' },
    closingTxtEN: { type: String, maxLength: 8000, default: '' },
    footerEN: { type: String, maxLength: 300, default: '' },
    introTxtFR: { type: String, maxLength: 1200, default: '' },
    closingTxtFR: { type: String, maxLength: 8000, default: '' },
    footerFR: { type: String, maxLength: 300, default: '' }
  },
  // 13 preférence inscription
  inscriptionPreferences: {
    showMyName: { type: Boolean, default: true },
    introTxtEN: { type: String, maxLength: 1200, default: '' },
    closingTxtEN: { type: String, maxLength: 8000, default: '' },
    footerEN: { type: String, maxLength: 300, default: '' },
    introTxtFR: { type: String, maxLength: 1200, default: '' },
    closingTxtFR: { type: String, maxLength: 8000, default: '' },
    footerFR: { type: String, maxLength: 300, default: '' }
  },
  // 14 préférence devis
  devisPreferences: {
    showMyName: { type: Boolean, default: true },
    showSignBlock: { type: Boolean, default: false },
    introTxtEN: { type: String, maxLength: 1200, default: '' },
    closingTxtEN: { type: String, maxLength: 800, default: '' },
    footerEN: { type: String, maxLength: 300, default: '' },
    introTxtFR: { type: String, maxLength: 1200, default: '' },
    closingTxtFR: { type: String, maxLength: 8000, default: '' },
    footerFR: { type: String, maxLength: 300, default: '' },
    saleTermsEN: { type: String, maxLength: 42000, default: '' },
    saleTermsFR: { type: String, maxLength: 42000, default: '' },
  },

  facilityId: { type: mongoose.Types.ObjectId, ref: 'Facility' }, // TO DELETE ...
  enterpriseId: { type: mongoose.Types.ObjectId, ref: 'Enterprise' }
}, { timestamps: true });

module.exports = mongoose.model("InvoicesConfig", invoicesConfigSchema, "invoicesconfigs", { strict: false });