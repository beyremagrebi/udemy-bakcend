const mongoose = require("mongoose");

const schema = new mongoose.Schema({
    name: { type: String, required: true },
    fileType: { type: String, required: true },
    filename: { type: String, required: true },
    statut: {
        type: String,
        enum: ["A faire", "En cours", "Valide", "Non valide"],
        default: "A faire",
    },
    archived: { type: Boolean, default: false },
    user: { type: mongoose.Types.ObjectId, ref: "User" },
}, { timestamps: true });

module.exports = mongoose.model('UserDocument', schema, 'user-documents', { strict: false });