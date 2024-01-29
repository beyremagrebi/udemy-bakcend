const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');


const sousPeriodeSchema  = new mongoose.Schema({
    name: { type: String, required:true, maxlength:50 },
    code: { type: String, unique: true, default: uuidv4},
    specialities : [{ type: mongoose.Schema.Types.ObjectId, ref: 'specialityFaculty' }],
    scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
    //module
    modules : [{ type: mongoose.Schema.Types.ObjectId, ref: 'Module' }],

});


const SousPeriode = mongoose.model("SousPeriode", sousPeriodeSchema, "sousPeriodes", { strict: false });

module.exports = SousPeriode;

