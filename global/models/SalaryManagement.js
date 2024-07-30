const mongoose = require("mongoose");

const salaryManagementSchema = new mongoose.Schema({
  teacherType: {
    type: String,
    enum: ["Permanent", "Vocataire"],
    required: true,
  },
  Type: {
    type: String,
    enum: ["Variable", "Fixed"],
    required: true,
  },
  hireDate: {
    type: Date,
    required: true,
  },
  Salary: {
    type: Number,
    required: true,
  },
  teacherName: {
    type: String,
    required: true,
  },

}, { timestamps: true });

const SalaryManagement = mongoose.model("SalaryManagement", salaryManagementSchema);

module.exports = SalaryManagement;
