const mongoose = require("mongoose");
const { v4: uuidv4 } = require('uuid');

const sectionSchema = new mongoose.Schema({
    name: { type: String },
    code: { type: String, unique: true, default: uuidv4 },
    levels: [{ type: mongoose.Types.ObjectId, ref: "LevelLycee" }],
    parcours: [{ type: mongoose.Types.ObjectId, ref: "ParcourLycee" }],
    scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
});

const Section = mongoose.model("SectionLycee", sectionSchema, "sectionLycees", { strict: false });
module.exports = Section;