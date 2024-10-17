const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const inscriptionSchema = new Schema({
  type: { type: String, enum: ['pre-insc', 'insc'], required: true },
  numeration:{
    type: String
  },
  status: {
    type: String,
  },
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
      },
      datePayment: {type : String},
      transactionNumber: {type :String},              
      chequeNumber: { type: String},
      dateChequeRecu: { type: String},
      versable : {type : String ,
        enum: ["Versable", "Non versable"],
                   
      },
      chequeGarantie:{ 
        type: Boolean,
     
      },
      noteCheque: { type: String},
    }
  ],
  currency:{
    type: String
  },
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
  rib: {
    iban: String,
    bic: String,
    titulaire: String
  },

  conditions: {
    paymentTerm: {type:String},
    modalityPayment:{type:String , default :"sans facilité",enum: ["sans facilité", "avec facilité"],},
    lateInterest: {type:String},
    closingTxt: {type:String},
  },
  
  footerTxt: {type : String},
  noneTvaTxt: {type :String},
  
  notes: { type: String },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  facilityId: { type: mongoose.Types.ObjectId, ref: 'Facility' },
  enterpriseId: { type: mongoose.Types.ObjectId, ref: 'Enterprise' },
  studentfacture : {
    id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // implement-me in the controller... reference to the user
    firstName: {type:String},
    lastName:{type:String},
    email:{type:String}
  },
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