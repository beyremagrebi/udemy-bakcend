const { default: mongoose } = require("mongoose");

const ModuleSchema = new mongoose.Schema({
    name: { type: String, required: true },
    lessons:[{ type: mongoose.Types.ObjectId, ref: "lessonLMS" }]
}, { timestamps: true  , strict: false },
);

const ModuleLms = mongoose.model(
    "ModuleLMS",
    ModuleSchema,
    "module-lms",

);
module.exports = ModuleLms;