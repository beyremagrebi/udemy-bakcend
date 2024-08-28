const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const charteTypeSchema = new Schema({
  title: { type: String }, 
  
  
  facilityId: { type: mongoose.Types.ObjectId, ref: 'Facility' },
}, { timestamps: true });

module.exports = mongoose.model("chargeType", charteTypeSchema);
