/**
 * whay the string name _Module (module with _ as a prefix ) ?
 * because the name Module causes some errors ( i guess it's a taken word for the express framwork )
 */

const mongoose = require('mongoose');



const moduleSchema  = new mongoose.Schema({
    name: { type: String, required:true, maxlength:50 },
    coefficient:{type:String},
    credit:{type:String},
    departementId:{type:mongoose.Types.ObjectId,ref:"departement"},
    facilityId:{type:mongoose.Types.ObjectId,ref:"Facility"},
    specialityId:[{type:mongoose.Types.ObjectId,ref:"Speciality"}],
    subjectId:[{type:mongoose.Types.ObjectId,ref:"Subject"}],
    levelId:[{type:mongoose.Types.ObjectId,ref:"Level"}],
    enterpriseId: { type: mongoose.Types.ObjectId, ref: "Enterprise" },
    subjects:[{type:mongoose.Types.ObjectId,ref:"Subject"}]
});


module.exports = mongoose.model("module", moduleSchema, "modules", { strict: false });
