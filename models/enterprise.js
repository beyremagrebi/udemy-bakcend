const mongoose = require("mongoose");
const Schema = mongoose.Schema;


const entrepriseSchema = new Schema({
    name: { type: String, },
    email: {type: String, },
    phone: { type: String },
    description: { type: String, minlength: 10 },
    address: { type: String, },

});

module.exports = mongoose.model("Entreprise", entrepriseSchema);