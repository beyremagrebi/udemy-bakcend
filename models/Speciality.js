const mongoose = require('mongoose');



const specialitySchema  = new mongoose.Schema({
    name: { type: String,required:true, maxlength:50 },
    code:{type:String,unique:true},
    facilityId:{type:mongoose.Types.ObjectId,ref:"Facility"},
    departementId: { type: mongoose.Types.ObjectId, ref: "departement"},
    enterpriseId: { type: mongoose.Types.ObjectId, ref: "Enterprise" },
    classes:[{type: mongoose.Types.ObjectId, ref: "Classe"}],
    modules:[{ type: mongoose.Types.ObjectId, ref: "module" }],
    subjects:[{type: mongoose.Types.ObjectId, ref: "Subject"}],
    levels:[{type: mongoose.Types.ObjectId, ref: "Level"}],
});

module.exports = mongoose.model("speciality", specialitySchema, "specialities", { strict: false });