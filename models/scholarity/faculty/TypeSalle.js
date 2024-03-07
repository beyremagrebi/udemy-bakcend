const mongoose = require("mongoose");


const typeSalleSchema = new mongoose.Schema({
  name: { type: String, required: true },
  scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },

});

const TypeSalle = mongoose.model("TypeSalleFaculty", typeSalleSchema, "typeSalleFaculties", { strict: false });
module.exports = TypeSalle;
