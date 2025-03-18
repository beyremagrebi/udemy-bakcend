const mongoose = require("mongoose");
const { v4: uuidv4 } = require('uuid');

const levelSchema = new mongoose.Schema({
    name: { type: String },
    code: { type: String, unique: true, default: uuidv4 },
    scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
});

const Level = mongoose.model("LevelCollege", levelSchema, "levelColleges", { strict: false });
module.exports = Level;