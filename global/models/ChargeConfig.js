const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const chargeConfigSchema = new Schema({
  chargeType: { type: String }, 
  
  
  facilityId: { type: mongoose.Types.ObjectId, ref: 'Facility' },
}, { timestamps: true });

module.exports = mongoose.model("ChargeConfig", chargeConfigSchema);
