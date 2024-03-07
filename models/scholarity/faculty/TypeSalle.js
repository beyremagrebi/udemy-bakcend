const mongoose = require("mongoose");
const { v4: uuidv4 } = require('uuid');


const typeSalleSchema = new mongoose.Schema({
  name: { type: String, required: true },
  code: { type: String, unique: true, default: uuidv4 },
  scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },

});

const TypeSalle = mongoose.model("TypeSalleFaculty", typeSalleSchema, "typeSalleFaculties", { strict: false });
module.exports = TypeSalle;
