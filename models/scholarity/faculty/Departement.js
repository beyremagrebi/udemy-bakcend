const mongoose = require("mongoose");
const { v4: uuidv4 } = require('uuid');
const { UniversityScholarityConfig } = require("../ScholarityConfig");


const departementSchema = new mongoose.Schema({
  name: { type: String, required: true, maxlength: 50 },
  code: { type: String, unique: true, default: uuidv4},
  domaine : { type: mongoose.Types.ObjectId, ref: "DomaineFaculty" },
  filieres : [{ type: mongoose.Schema.Types.ObjectId, ref: 'Filiere' }],
  scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
});


departementSchema.pre("deleteOne", { document: true, query: false }, async function (next) {
  await mongoose.model("Filiere").deleteMany({ _id: { $in: this.filieres } });
  next();
});

departementSchema.pre("deleteMany",{document: true, query: true}, async function (next) {
  try {
    const filiereModel = mongoose.model("Filiere");
    const config = await UniversityScholarityConfig.findById(this.scholarityConfigId);
    console.log(config);
    config && config.departements.pull(this._id);
    await config.save();
    const departements = await this.model.find(this.getQuery());
    const filieresIds = departements.reduce((ids, departement) => {
      return ids.concat(departement.filieres.map(id => id));
    }, []);
    await filiereModel.deleteMany({ _id: { $in: filieresIds.map(id => new mongoose.Types.ObjectId(id)) } });
    next();
  } catch (error) {
    console.error(error);
    next(error);
  }
  
})

const departementModel = mongoose.model("DepartementFaculty", departementSchema, "departementFaculties", { strict: false });

module.exports = departementModel;
