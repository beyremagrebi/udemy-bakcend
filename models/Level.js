const mongoose = require('mongoose');



const levelSchema  = new mongoose.Schema({
    name: { type: String, required:true, maxlength:50 },
    code:{type:String,unique:true},
    facilityId:{type:mongoose.Types.ObjectId,ref:"Facility"},
    modules:[{type:mongoose.Types.ObjectId,ref:"module"}],
    classes:[{type:mongoose.Types.ObjectId, ref: "Classe"}],
    speciality: { type: mongoose.Types.ObjectId, ref: "speciality" },
});

module.exports = mongoose.model("Level", levelSchema, "levels", { strict: false });