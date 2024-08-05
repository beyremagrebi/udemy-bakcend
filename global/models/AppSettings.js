const mongoose = require("mongoose");

const schema = new mongoose.Schema(
    {
        version: { type: Number },
        date: { type: Date },
        changelog: { type: String },
    },
    { timestamps: true }
);
const AppSettings = mongoose.model("AppSettings", schema, "app-settings", {
    strict: false,
});

module.exports = AppSettings;
