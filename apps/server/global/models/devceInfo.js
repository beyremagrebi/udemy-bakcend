const mongoose = require("mongoose");

const schema = new mongoose.Schema(
  {
    email: {  type:String,required : true},
    androidId: { type: String, required: true }, 
    serialNumber: { type: String },            
    fingerprint: { type: String },
    device: { type: String },                
    hardware: { type: String },
    host: { type: String },
    androidVersionCodename: { type: String },  
    lastActiveAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

const DeviceInfo = mongoose.model("DeviceInfo", schema, "device-info");

module.exports = DeviceInfo;
