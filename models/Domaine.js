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
domaineSchema.pre("deleteMany",{ document: false, query: true },async function(next) {
  try {
    const departementModel = mongoose.model("departement");
    const domaines = await this.model.find(this.getQuery());
    const departementsIds = domaines.reduce((ids, domaine) => {
      return ids.concat(domaine.departements.map(id => id));
    }, []);
    await departementModel.deleteMany({ _id: { $in: departementsIds.map(id => new mongoose.Types.ObjectId(id)) } });
    next();
  } catch (error) {
    console.error(error);
    next(error);
  }
});
const Domaine = mongoose.model("Domaine", domaineSchema, "domaines",{ strict: false });

module.exports = Domaine;
