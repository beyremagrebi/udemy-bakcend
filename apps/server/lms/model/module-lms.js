const { default: mongoose } = require("mongoose");

const ModuleSchema = new mongoose.Schema({
    name: { type: String, required: true },
    categorie: { type: mongoose.Types.ObjectId, ref: "CategorieLMS", },
    scholarityConfigId: {
        type: mongoose.Types.ObjectId,
        ref: "ScholarityConfig",
        required: true
    },
    scholarityConfigId: {
        type: mongoose.Types.ObjectId,
        ref: "ScholarityConfig",
        required: true
    },
}, { timestamps: true });


const ModuleLms = mongoose.model(
    "ModuleLMS",
    ModuleSchema,
    "module-lms",

);
module.exports = ModuleLms;