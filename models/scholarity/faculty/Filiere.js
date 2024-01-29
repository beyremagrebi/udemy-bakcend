const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');



const filiereSchema  = new mongoose.Schema({
    code: { type: String, unique: true, default: uuidv4},
    name: { type: String, required:true, maxlength:50 },
    formation : { type: mongoose.Schema.Types.ObjectId, ref: 'Formation' },
    departement : { type: mongoose.Schema.Types.ObjectId, ref: 'DepartementFaculty' },
    scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },

    
});


const Filiere = mongoose.model("Filiere", filiereSchema, "filieres", { strict: false });

module.exports = Filiere;
