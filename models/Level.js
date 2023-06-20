const mongoose = require('mongoose');



const levelSchema  = new mongoose.Schema({
    name: { type: String },
    enterpriseId: { type: mongoose.Types.ObjectId, ref: "Enterprise" },
    classes:[{type:mongoose.Types.ObjectId, ref: "Classe"}]
});

module.exports = mongoose.model("Level", levelSchema, "levels", { strict: false });