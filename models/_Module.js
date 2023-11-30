/**
 * whay the string name _Module (module with _ as a prefix ) ?
 * because the name Module causes some errors ( i guess it's a taken word for the express framwork )
 */

const mongoose = require('mongoose');



const moduleSchema  = new mongoose.Schema({
    name: { type: String, required:true, maxlength:50 },
    code:{type:String,unique:true},
    semestre:{type:String},
    coefficient:{type:Number},
    credit:{type:Number},
    type:{type:String,enum:["TD","Cour","TP"]},
    departementIds:[{type:mongoose.Types.ObjectId,ref:"departement"}],
    facilityId:{type:mongoose.Types.ObjectId,ref:"Facility"},
    specialities:[{type:mongoose.Types.ObjectId,ref:"speciality"}],
    subjectId:[{type:mongoose.Types.ObjectId,ref:"Subject"}],
    levelId:{type:mongoose.Types.ObjectId,ref:"Level"},
    classes:[{type:mongoose.Types.ObjectId,ref:"Classe"}],
    enterpriseId: { type: mongoose.Types.ObjectId, ref: "Enterprise" },
});


module.exports = mongoose.model("module", moduleSchema, "modules", { strict: false });
