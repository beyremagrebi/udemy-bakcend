const { default: mongoose } = require("mongoose");

const ModuleSchema = new mongoose.Schema({
    name: { type: String, required: true },
    courses:[{ type: mongoose.Types.ObjectId, ref: "CoursLMS" }]

}, { timestamps: true  , strict: false },
);

const ModuleLms = mongoose.model(
    "ModuleLMS",
    ModuleSchema,
    "module-lms",

);
module.exports = ModuleLms;