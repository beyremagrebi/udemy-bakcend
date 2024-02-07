const mongoose = require("mongoose");

const periodeSchema = new mongoose.Schema({
  name: { type: String },
  date: { type: String },
  scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
});

const Periode = mongoose.model("PeriodFaculty", periodeSchema, "periodFaculties", { strict: false });
module.exports = Periode;
