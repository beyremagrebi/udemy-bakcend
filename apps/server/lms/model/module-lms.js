const { default: mongoose } = require("mongoose");

const ModuleSchema = new mongoose.Schema({
    name: { type: String, required: true },
}, { timestamps: true });


const ModuleLms = mongoose.model(
    "ModuleLMS",
    ModuleSchema,
    "module-lms",

);
module.exports = ModuleLms;