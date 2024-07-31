const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const expenseSchema = new Schema({
  chargeType: { type: String },
  type: {
    type: String,
    enum: ["Variable", "Fixed"],
    required: true,
  },
  title: { type: String, required: true },
  dates: [{ type: Date, required: true }],
  amount: { type: Number, required: true },
  description: { type: String },
  status: {
    type: String,
    enum: ["Neutral", "In Progress", "Rejected"],
    default: "Neutral"
    
  },
  comment : {type:String} , 
  facilityId: { type: mongoose.Types.ObjectId, ref: 'Facility' },

}, { timestamps: true });

const Expense = mongoose.model("Expense", expenseSchema);

module.exports = Expense;