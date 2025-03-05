const mongoose = require("mongoose");

const parcourSchema = new mongoose.Schema({
    name: { type: String },
    levels: [{ type: mongoose.Types.ObjectId, ref: "LevelLycee" }],
    scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
});

const Parcour = mongoose.model("ParcourLycee", parcourSchema, "parcourLycees", { strict: false });
module.exports = Parcour;