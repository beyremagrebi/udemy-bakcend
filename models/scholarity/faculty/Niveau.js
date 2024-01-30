const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');


const levelAndFiliereSchema  = new mongoose.Schema({
    name: { type: String, required:true, maxlength:50 },
    code: { type: String, unique: true, default: uuidv4},
    filiere : { type: mongoose.Schema.Types.ObjectId, ref: 'Filiere' },
    level : { type: Number },
    scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
    parcours :[ { type: mongoose.Schema.Types.ObjectId, ref: 'Parcours' }],
    //module
});


const LevelAndFiliere = mongoose.model("LevelAndFiliere", levelAndFiliereSchema, "levelsAndFilieres", { strict: false });

module.exports = LevelAndFiliere;

