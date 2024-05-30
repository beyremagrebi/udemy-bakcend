const mongoose = require("mongoose");

const schema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String, required: true },
    dueDate: { type: Date, required: true },
    assignedUsers: [{ type: mongoose.Types.ObjectId, ref: "User", required: true }],
    filename: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.model('Assignment', schema, 'assignments', { strict: false });