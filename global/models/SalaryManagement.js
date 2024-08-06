const mongoose = require("mongoose");

const salaryManagementSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ["Permanent", "Vocataire"],
  },
  name: {
    type: String,
    required: true,
  },
  hireDate: {
    type: String,
    required: true,
  },
  salary: {
    type: Number,
    required: true,
  },
  FraisSceance : {
    type : Number ,
  },

  FraisAbsence : {
    type: Number,
  },
  DateActivation  : {
    type: Number,
  },

 
  status: {
    type: String,
    enum: ["Neutre", "En cours", "Refuser"],

    default: "Neutre"
    
  },
  facilityId: { type: mongoose.Types.ObjectId, ref: 'Facility' },

  

}, { timestamps: true });

const SalaryManagement = mongoose.model("salaryManagement", salaryManagementSchema);

module.exports = SalaryManagement;
