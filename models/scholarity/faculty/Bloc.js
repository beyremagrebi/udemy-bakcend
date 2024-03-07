const mongoose = require("mongoose");
const { v4: uuidv4 } = require('uuid');

const blocSchema = new mongoose.Schema({
    name: { type: String, required: true },
    code: { type: String, unique: true, default: uuidv4 },
    scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },

});

const Bloc = mongoose.model("BlocFaculty", blocSchema, "blocFaculties", { strict: false });
module.exports = Bloc;
