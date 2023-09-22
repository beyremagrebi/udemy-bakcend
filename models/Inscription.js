const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const inscriptionSchema = new Schema({
  type: { type: String, enum: ['pre-insc', 'insc'], required: true },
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
    id: { type: mongoose.Types.ObjectId, ref: 'User' }, // the student id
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
  paymentDetails: [
    // payment can be through multiple slices so each payment slice can have different payment method (espèces, chèque-garantie, chèque-versable virement bancaire)
    // “1 a N blocs de modalité de paiement...”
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

module.exports = mongoose.model("Inscription", inscriptionSchema, "inscriptions", { strict: false });



/*

En tant que Admin-Company, Admin, ou bien Editeur je dois cliquer sur l’icone Plus (+) dans le menu Inscription a fin de faire une nouvelle pré-inscription d’un client BtoC

Une interface s’affiche qui indique au début une liste déroulante pour choisir un client BtoC (Parent qui peut avoir N étudiant  ou bien un simple Etudiant) et une autre 
liste déroulante pour sélectionner le nom de l’étudiant pour l’inscription

Scenario 1 : --------------------------------------------
Apres avoir choisir un client “Simple étudiant” la fiche d’inscription contient JUST UN SEUL BLOC DE SERVICE et de 1 a N blocs de modalité de paiement 

Scenario 2 : --------------------------------------------
Apres avoir choisir un client “Parent Avec min 2 a N Etudiant”, dans la liste déroulante Etudiant je dois avoir deux Nom des deux étudiants, donc je dois choisir juste un seule étudiant
pour lui faire l’inscription et pour le 2eme étudiant il faut lui créer une autre Pré-inscription avec même parent et dans les deux pré-inscription la fiche d’inscription contient toujours 
juste un seul bloc de service et de 1 a N blocs de modalité de paiement

NB : Chaque Parent peut avoir N fiche d’inscription selon le nombre de chaque Enfant (Etudiant), sauf que il faut regroupé tout les fiches d’inscri dans la partie paiement de détail profil Client BtoC “Parent” 
*/