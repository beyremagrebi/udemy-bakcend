const mongoose = require("mongoose");
const { v4: uuidv4 } = require('uuid');



const domaineSchema = new mongoose.Schema({
    name: { type: String },
    code:{type:String,unique:true, default:uuidv4()},
    departements : [{ type: mongoose.Types.ObjectId, ref: "Departement" }],
    scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
},
{timestamps:true}
);


const Domaine = mongoose.model("DomaineFaculty", domaineSchema);

module.exports = Domaine;
