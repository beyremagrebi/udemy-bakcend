const mongoose = require("mongoose");

const schema = new mongoose.Schema({
    name: { type: String, required: true },
    fileType: { type: String, required: true },
    filename: { type: String, required: true },
    user: { type: mongoose.Types.ObjectId, ref: "User" },
}, { timestamps: true });

module.exports = mongoose.model('UserDocument', schema, 'user-documents', { strict: false });