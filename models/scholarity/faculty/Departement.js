const mongoose = require("mongoose");
const { v4: uuidv4 } = require('uuid');


const departementSchema = new mongoose.Schema({
  name: { type: String, required: true, maxlength: 50 },
  code: { type: String, unique: true, default: uuidv4},
  domaine : { type: mongoose.Types.ObjectId, ref: "DomaineFaculty" },
  filieres : [{ type: mongoose.Schema.Types.ObjectId, ref: 'FiliereFaculty' }],
  scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
});

const departementModel = mongoose.model("DepartementFaculty", departementSchema, "departementFaculties", { strict: false });


module.exports = departementModel;
