const mongoose = require('mongoose');



const levelSchema  = new mongoose.Schema({
    name: { type: String, required:true, maxlength:50 },
    code:{type:String,unique:true},
    facilityId:{type:mongoose.Types.ObjectId,ref:"Facility"},
    departementId: { type: mongoose.Types.ObjectId, ref: "departement" },
    modules:[{type:mongoose.Types.ObjectId,ref:"module"}],
    classes:[{type:mongoose.Types.ObjectId, ref: "Classe"}],
    speciality: { type: mongoose.Types.ObjectId, ref: "speciality" },
});

module.exports = mongoose.model("Level", levelSchema, "levels", { strict: false });