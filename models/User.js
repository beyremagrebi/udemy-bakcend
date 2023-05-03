const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const userSchema = new Schema({
    nom: { type: String },
    prenom: { type: String },
    email: { type: String },
    address: { type: String },
    numeroTelephone: { type: String },
    image: { type: String }, // image url
    motDePasse: { type: String },
    stateZip: { type: String }
});

module.exports = userSchema;

// module.exports = mongoose.model("User", userSchema);