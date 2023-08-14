const mongoose = require('mongoose');



const levelSchema  = new mongoose.Schema({
    name: { type: String, required:true, maxlength:50 },
    facilityId:{type:mongoose.Types.ObjectId,ref:"Facility"},
    enterpriseId: { type: mongoose.Types.ObjectId, ref: "Enterprise" },
    classes:[{type:mongoose.Types.ObjectId, ref: "Classe"}],
    specility:[{type:mongoose.Types.ObjectId, ref: "Speciality"}],
});

module.exports = mongoose.model("Level", levelSchema, "levels", { strict: false });