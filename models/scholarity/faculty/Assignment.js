const mongoose = require("mongoose");

const schema = new mongoose.Schema({
    name: { type: String },
    description: { type: String },
    dueDate: { type: Date },
    assignedUser: { type: mongoose.Types.ObjectId, ref: "User" },
})

const Assignment = mongoose.model("Assignment", schema, "assignments", { strict: false });
module.exports = Assignment;