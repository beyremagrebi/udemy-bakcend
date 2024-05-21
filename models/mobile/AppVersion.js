const mongoose = require("mongoose");

const schema = new mongoose.Schema(
    {
        major: { type: Number },
        minor: { type: Number },
        patch: { type: Number },
        date: { type: Date },
        changelog: { type: String },
    },
    { timestamps: true }
);
const Comment = mongoose.model("AppVersion", schema, "app-versions", {
    strict: false,
});

module.exports = Comment;
