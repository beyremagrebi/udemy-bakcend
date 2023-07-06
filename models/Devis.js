const mongoose = require("mongoose");

const devisSchema = new mongoose.Schema({
    name: { type: String, required: true }, //name of the devis
    customer: { type: String, required: true }, //name of the client
    email: { type: String, required: true }, // email of the client
    address: { type: String, required: true }, //client's address
    notes: { type: String }, //notes that a commercial can add
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // the commercial who created the devis
    fileURl: { type: String }, // the url of the pdf file
    userLocation: { type: String }, // the location of the commercial when he created the devis
    userLongitude: { type: String }, // the longitude of the commercial when he created the devis (used to display the location on a map)
    userLatitude: { type: String }, // the latitude of the commercial when he created the devis (used to display the location on a map)
}, { timestamps: true });

module.exports = mongoose.model("Devis", devisSchema, "devis", { strict: false });