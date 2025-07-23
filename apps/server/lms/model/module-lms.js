const { default: mongoose } = require("mongoose");

const ModuleSchema = new mongoose.Schema({
    name: { type: String, required: true },
    categorie:{type: mongoose.Types.ObjectId, ref: "CategorieLMS",}
}, { timestamps: true });


const ModuleLms = mongoose.model(
    "ModuleLMS",
    ModuleSchema,
    "module-lms",

);
module.exports = ModuleLms;