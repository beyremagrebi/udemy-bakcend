const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const expenseSchema = new Schema({
  chargeType: { type: mongoose.Types.ObjectId, ref: "chargeType" },
  type: {
    type: String,
    enum: ["Variable", "Fixe"],
    required: true,
  },
  title: { type: String, required: true },
  dates: [{ type: String, required: true }],
  amount: { type: Number, required: true },
  description: { type: String },
  status: {
    type: String,
    enum: ["Neutre", "En cours", "Refuser"],
    default: "Neutre"
    
  },
  comment : {type:String} , 
  facilityId: { type: mongoose.Types.ObjectId, ref: 'Facility' },

}, { timestamps: true });

const Expense = mongoose.model("Expense", expenseSchema);

module.exports = Expense;