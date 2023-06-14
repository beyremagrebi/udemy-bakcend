const mongoose = require("mongoose");

const specialitySchema = new mongoose.Schema({
  name: { type: String },
  departementId: { type: mongoose.Schema.Types.ObjectId, ref: "Departement" },
  enterpriseId: { type: mongoose.Schema.Types.ObjectId, ref: "Enterprise" },
});

const Speciality = mongoose.model("speciality", specialitySchema);
module.exports = Speciality;
