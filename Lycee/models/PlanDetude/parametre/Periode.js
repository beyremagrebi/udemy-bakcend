const mongoose = require("mongoose");

const periodeSchema = new mongoose.Schema({
    name: { type: String },
    startDate: { type: String },
    endDate: { type: String },
    scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
    classes: [{ type: mongoose.Types.ObjectId, ref: "ClasseLycee" }]
});

const Periode = mongoose.model("PeriodLycee", periodeSchema, "periodLycees", { strict: false });
module.exports = Periode;
