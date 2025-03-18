const mongoose = require("mongoose");
const { v4: uuidv4 } = require('uuid');

const blocSchema = new mongoose.Schema({
    name: { type: String, required: true },
    code: { type: String, unique: true, default: uuidv4 },
    salles: [{ type: mongoose.Schema.Types.ObjectId, ref: 'SalleLycee' }],
    scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },

});

const Bloc = mongoose.model("BlocLycee", blocSchema, "blocLycees", { strict: false });
module.exports = Bloc;
