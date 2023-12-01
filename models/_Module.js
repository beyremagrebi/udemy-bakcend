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
    facilityId:{type:mongoose.Types.ObjectId,ref:"Facility"},
    subjects:[{type:mongoose.Types.ObjectId,ref:"Subject"}],
    level:{type:mongoose.Types.ObjectId,ref:"Level"},
});


module.exports = mongoose.model("module", moduleSchema, "modules", { strict: false });
