const mongoose = require("mongoose");

const blocSchema = new mongoose.Schema({
    name: { type: String, required: true },
    scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },

});

const Bloc = mongoose.model("BlocFaculty", blocSchema, "blocFaculties", { strict: false });
module.exports = Bloc;
