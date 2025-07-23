const { default: mongoose } = require("mongoose");

const CategoreSchema = new mongoose.Schema({
    name: { type: String, required: true },
    scholarityConfigId: {
        type: mongoose.Types.ObjectId,
        ref: "ScholarityConfig",
        required: true
    },
}, { timestamps: true });


const CategoreLms = mongoose.model(
    "CategorieLMS",
    CategoreSchema,
    "categorie-lms",

);
module.exports = CategoreLms;