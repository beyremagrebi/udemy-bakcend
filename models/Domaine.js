const mongoose = require("mongoose");


const domaineSchema = new mongoose.Schema({
    name: { type: String },
    code:{type:String,unique:true},
    departements: [{ type: mongoose.Types.ObjectId, ref: "departement" }],
    facilityId: { type: mongoose.Types.ObjectId, ref: "Facility" },
},
{timestamps:true}
);


const Domaine = mongoose.model("Domaine", domaineSchema, "domaines",{ strict: false });

module.exports = Domaine;
