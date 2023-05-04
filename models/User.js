const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const userSchema = new Schema({
    firstName: { type: String },
    lastName: { type: String },
    email: { type: String },
    phoneNumber: { type: String },
    address: { type: String },
    imageUrl: { type: String },
    password: { type: String },
    stateZip: { type: String },
    entreprise: { type: mongoose.Types.ObjectId }, // it represent a reference to the entreprise that this user belongs to
    /**
     * the most important field that will identifiy the role of the user
     * it should take one of those values : 
     * - "entreprise" wich represent the entreprise admin
     * - "admin" wich represent a simple admin of an entreprise
     * - "editor" wich represent an editor of an entreprise
     * - "viewer"
     * - "formateur"
     * - "student" wich represent a student in an entreprise
     */
    role: {type: String, required: true },

    // this fields represente the aditional information required for the user with the role of entreprise
    // in case that the role of the user is not an entreprise those field will be null.
    siteWeb : { type: String },
    datePaiement: {type: Date },
    dateProchainPaiment: {type: Date},
    montant: { type: String },
    referenceFacture: { type: String },
    matriculeFiscal: { type: String },
    etat: { type: String },
});


module.exports = mongoose.model("User", userSchema);