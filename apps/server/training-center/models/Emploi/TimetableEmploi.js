const mongoose = require('mongoose');

const timeTableCentreSchema = new mongoose.Schema({
  classe : {type:mongoose.Types.ObjectId,ref:"ClasseCenter"},
  sessions: [{ type: mongoose.Types.ObjectId, ref: "EmploiCentre" }],
  scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
}, { timestamps: true },);

const TimeTableCentre = mongoose.model('TimeTableCentre', timeTableCentreSchema);
module.exports = TimeTableCentre;
