const mongoose = require('mongoose');


const levelAndFiliereSchema  = new mongoose.Schema({
    name: { type: String, required:true, maxlength:50 },
    code: { type: String, unique: true},
    filiere : { type: mongoose.Schema.Types.ObjectId, ref: 'Filiere' },
    level : { type: Number },
    scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
    //module
});


const LevelAndFiliere = mongoose.model("LevelAndFiliere", levelAndFiliereSchema, "levelsAndFilieres", { strict: false });

module.exports = LevelAndFiliere;

