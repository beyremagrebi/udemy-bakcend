const mongoose = require("mongoose");

const salaryManagementSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ["Permanent", "Vacataire"],
  },
  name: {type: String, required: true},
  nameId: {
    type: mongoose.Types.ObjectId, 
    ref: 'User'
  },
  
  hireDate: { // from hire date to current date
    type: String,
    required: true,
  },
  salaryBrute: {
    type: Number,
  },
  // periodWork:{
  //   type: String,
  // },
  seanceNumber:{
    type: Number,
  },
  // fraisPeriod : {
  //   type : Number ,
  // },
  fraisTotal : {
    type : Number ,
  },
  fraisAbsence : {
    type: Number,
  },
  // dateActivationPayment  : {
  //   type: Number,
  // },

  finalSalaries:
    {
  

      months: [
        {
          _id: false,
          month: { type: String },  // month in 'MM/YYYY' or specific date format
          fraisAbsence: { type: Number },
          joursAbsence: { type: Number },
          joursPresence: { type: Number},  // Days present for Permanent
          isPaid: { type: Boolean, default: false },
        },
      ]
    },
  status: {
    type: String,
    enum: ["Neutre", "En cours", "Refuser"],

    default: "Neutre"
    
  },

  statusChanged: [
    {
      status: { type: String, enum: ["Neutre", "En cours", "Refuser"] },
      date: { type: Date, default: Date.now },
    },
  ],
  paymentDetails:[ { 
    Mois: { type: String }, 
    Paid:{type: String, enum: [ "Paid", "UnPaid"] }, 
    amount: { type: Number }, 
    datePaid: { type: Date,default: Date.now },  
  }],

  facilityId: { type: mongoose.Types.ObjectId, ref: 'Facility' },

  

}, { timestamps: true }); 

const SalaryManagement = mongoose.model("salaryManagement", salaryManagementSchema);

module.exports = SalaryManagement;


