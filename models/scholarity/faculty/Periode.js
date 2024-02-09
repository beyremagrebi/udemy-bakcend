const mongoose = require("mongoose");

const periodeSchema = new mongoose.Schema({
  name: { type: String },
  startDate: { type: String },
  endDate: { type: String },
  scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
  classes: [{ type: mongoose.Types.ObjectId, ref: "ClasseFaculty" }]
});

const Periode = mongoose.model("PeriodFaculty", periodeSchema, "periodFaculties", { strict: false });
module.exports = Periode;
