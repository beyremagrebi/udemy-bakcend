const mongoose = require("mongoose");
const { v4: uuidv4 } = require('uuid');
const { UniversityScholarityConfig } = require("../../global/models/ScholarityConfig");


const departementSchema = new mongoose.Schema({
  name: { type: String, required: true, maxlength: 50 },
  code: { type: String, unique: true, default: uuidv4},
  domaine : { type: mongoose.Types.ObjectId, ref: "DomaineFaculty" },
  filieres : [{ type: mongoose.Schema.Types.ObjectId, ref: 'Filiere' }],
  specialities : [{ type: mongoose.Schema.Types.ObjectId, ref: 'specialityFaculty' }],
  troncs : [{ type: mongoose.Schema.Types.ObjectId, ref: 'troncFaculty' }],
  scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
});


departementSchema.pre("deleteOne", { document: true, query: false }, async function (next) {
  await mongoose.model("DomaineFaculty").updateMany({ _id: { $in: this.domaine } }, { $pull: { departements: this._id } });
  await mongoose.model("Filiere").deleteMany({ _id: { $in: this.filieres } });
  await mongoose.model("specialityFaculty").deleteMany({ _id: { $in: this.specialities } });
  await mongoose.model("troncFaculty").deleteMany({ _id: { $in: this.troncs } });
  next();
});

departementSchema.pre("deleteMany",{document: false, query: true}, async function (next) {
  try {
    const filiereModel = mongoose.model("Filiere");
    const specialityModel = mongoose.model("specialityFaculty");
    const troncModel = mongoose.model("troncFaculty");
    const departements = await this.model.find(this.getQuery());
    const configIds = departements.reduce((ids, departement) => {
      return ids.concat(departement.scholarityConfigId);
    }, []);
    await UniversityScholarityConfig.updateMany({ _id: { $in: configIds } }, { $pull: { departements: { $in: departements.map(departement => departement._id) } } });
    const specialityIds = departements.reduce((ids, departement) => {
      return ids.concat(departement.specialities.map(id => id));
    },[]);
    const troncIds = departements.reduce((ids, departement) => {
      return ids.concat(departement.troncs.map(id => id));
    },[]);
    const filieresIds = departements.reduce((ids, departement) => {
      return ids.concat(departement.filieres.map(id => id));
    }, []);
    await specialityModel.deleteMany({ _id: { $in: specialityIds.map(id => new mongoose.Types.ObjectId(id)) } });
    await troncModel.deleteMany({ _id: { $in: troncIds.map(id => new mongoose.Types.ObjectId(id)) } });
    await filiereModel.deleteMany({ _id: { $in: filieresIds.map(id => new mongoose.Types.ObjectId(id)) } });
    next();
  } catch (error) {
    console.error(error);
    next(error);
  }
  
})

const departementModel = mongoose.model("DepartementFaculty", departementSchema, "departementFaculties", { strict: false });

module.exports = departementModel;
