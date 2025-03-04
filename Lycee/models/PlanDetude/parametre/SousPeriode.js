
const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');


const sousPeriodeSchema = new mongoose.Schema({
    name: { type: String, required: true, maxlength: 50 },
    code: { type: String, unique: true, default: uuidv4 },
    start: { type: String },
    end: { type: String },
    scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
    type: { type: String, enum: ['semestre', 'trimestre'], required: true, }
});

const SousPeriode = mongoose.model("SousPeriodeLycee", sousPeriodeSchema, "sousPeriodeLycees", { strict: false });

module.exports = SousPeriode;

