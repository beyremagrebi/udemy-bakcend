const mongoose = require('mongoose');



const levelSchema  = new mongoose.Schema({
    name: { type: String },
    enterpriseId: { type: mongoose.Types.ObjectId, ref: "Enterprise" }
});

module.exports = mongoose.model("Level", levelSchema, "levels", { strict: false });