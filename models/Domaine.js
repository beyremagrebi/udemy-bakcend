const mongoose = require("mongoose");


const domaineSchema = new mongoose.Schema({
    name: { type: String },
    code:{type:String,unique:true},
    departements: [{ type: mongoose.Types.ObjectId, ref: "departement" }],
    facilityId: { type: mongoose.Types.ObjectId, ref: "Facility" },
},
{timestamps:true}
);

domaineSchema.pre("deleteOne",{ document: true, query: false },async function(next) {
 await mongoose.model("departement").deleteMany({_id:{$in:this.departements}});
 next();
});
const Domaine = mongoose.model("Domaine", domaineSchema, "domaines",{ strict: false });

module.exports = Domaine;
