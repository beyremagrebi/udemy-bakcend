const mongoose = require('mongoose');



const specialitySchema  = new mongoose.Schema({
    name: { type: String,required:true, maxlength:50 },
    code:{type:String,unique:true},
    facilityId:{type:mongoose.Types.ObjectId,ref:"Facility"},
    departement: { type: mongoose.Types.ObjectId, ref: "departement"},
    levels:[{type: mongoose.Types.ObjectId, ref: "Level"}],
});

module.exports = mongoose.model("speciality", specialitySchema, "specialities", { strict: false });