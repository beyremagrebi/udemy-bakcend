const mongoose = require("mongoose");
const { v4: uuidv4 } = require('uuid');


const parcoursSchema = new mongoose.Schema({
    name: { type: String },
    code: { type: String, unique: true, default: uuidv4 },
    speciality: { type: mongoose.Types.ObjectId, ref: "specialityFaculty" },
    niveau: { type: mongoose.Types.ObjectId, ref: "LevelAndFiliere" },
    scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },

},
    { timestamps: true }
);


const Parcours = mongoose.model("Parcours", parcoursSchema, "parcours", { strict: false });

module.exports = Parcours;
