const { Schema, model, Types } = require("mongoose");

const periodSchema = new Schema({
  name: { type: String },
  code: { type: String, unique: true },
  startDate: { type: Date },
  endDate: { type: Date },
  classes: [{ type: Types.ObjectId, ref: "Classe" }],
  semestres: [{ type: Types.ObjectId, ref: "Semester" }],
  modules: [{ type: Types.ObjectId, ref: "module" }],
  subjects: [{ type: Types.ObjectId, ref: "Subject" }],
  level: { type: Types.ObjectId, ref: "Level" },
  facility: { type: Types.ObjectId, ref: "Facility" }
});

const Period = model("Period", periodSchema);
module.exports = Period;
