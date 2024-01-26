const mongoose = require("mongoose");
const { v4: uuidv4 } = require('uuid');



const domaineSchema = new mongoose.Schema({
    name: { type: String },
    code:{type:String,unique:true, default:uuidv4},
    departements : [{ type: mongoose.Types.ObjectId, ref: "DepartementFaculty" }],
    scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
},
{timestamps:true}
);


const Domaine = mongoose.model("DomaineFaculty", domaineSchema, "domainesFaculties", { strict: false });

module.exports = Domaine;
