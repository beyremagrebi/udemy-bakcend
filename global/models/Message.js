const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema({
    author: { type: mongoose.Types.ObjectId, ref: "User" },
    text: { type: String, trim: true },
    roomId: { type: mongoose.Schema.Types.ObjectId, ref: "Chat" },
    readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    type: { type: String, default: "text" },
}, {
    timestamps: true,
});
messageSchema.virtual('id').get(function() {
    return this._id.toHexString();
});

// Ensure virtual fields are serialised.
messageSchema.set('toJSON', {
    virtuals: true
});
const Message = mongoose.model("Message", messageSchema, "messages", {
    strict: false,
});
module.exports = Message;