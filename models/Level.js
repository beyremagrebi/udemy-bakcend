const mongoose = require('mongoose');



const levelSchema  = new mongoose.Schema({
    name: { type: String, required:true, maxlength:50 },
    code:{type:String,unique:true},
    facilityId:{type:mongoose.Types.ObjectId,ref:"Facility"},
    modules:[{type:mongoose.Types.ObjectId,ref:"module"}],
    semestres:[{type:mongoose.Types.ObjectId,ref:"Semester"}],
    classes:[{type:mongoose.Types.ObjectId, ref: "Classe"}],
    speciality: { type: mongoose.Types.ObjectId, ref: "speciality" },
    subjects:[{type:mongoose.Types.ObjectId,ref:"Subject"}], // TODO : will be added to the documentation
    periods:[{type:mongoose.Types.ObjectId,ref:"Period"}]
});

module.exports = mongoose.model("Level", levelSchema, "levels", { strict: false });
