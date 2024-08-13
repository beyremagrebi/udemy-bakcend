const mongoose = require("mongoose");

const schema = new mongoose.Schema(
    {
        major: { type: Number },
        minor: { type: Number },
        patch: { type: Number },
        changelog: { type: String },
    },
    { timestamps: true }
);
const AppSettings = mongoose.model("AppSettings", schema, "app-settings", {
    strict: false,
});

module.exports = AppSettings;
