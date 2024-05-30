const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');
const { UniversityScholarityConfig } = require('../../global/models/ScholarityConfig');



const filiereSchema = new mongoose.Schema({
  code: { type: String, unique: true, default: uuidv4 },
  name: { type: String, required: true },
  mention: { type: String, required: true, maxlength: 100 },
  formation: { type: mongoose.Schema.Types.ObjectId, ref: 'Formation' },
  departement: { type: mongoose.Schema.Types.ObjectId, ref: 'DepartementFaculty' },
  scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
  niveaux: [{ type: mongoose.Schema.Types.ObjectId, ref: 'LevelAndFiliere' }], // get level by filiere
});


filiereSchema.pre("deleteOne", { document: true, query: false }, async function (next) {
  await mongoose.model("Formation").updateMany({ _id: { $in: this.formation } }, { $pull: { filieres: this._id } });
  await mongoose.model("DepartementFaculty").updateMany({ _id: { $in: this.departement } }, { $pull: { filieres: this._id } });
  await mongoose.model("LevelAndFiliere").deleteMany({ _id: { $in: this.niveaux } });
  next();
});
filiereSchema.pre("deleteMany", { document: false, query: true }, async function (next) {
  try {
    const levelAndFiliereModel = mongoose.model("LevelAndFiliere");
    const filieres = await this.model.find(this.getQuery());
    const configIds = filieres.reduce((ids, filiere) => {
      return ids.concat(filiere.scholarityConfigId);
    }, []);
    await UniversityScholarityConfig.updateMany({ _id: { $in: configIds } }, { $pull: { filieres: { $in: filieres.map(filiere => filiere._id) } } });
    const levelAndFiliereIds = filieres.reduce((ids, filiere) => {
      return ids.concat(filiere.niveaux.map(id => id));
    }, []);
    await levelAndFiliereModel.deleteMany({ _id: { $in: levelAndFiliereIds.map(id => new mongoose.Types.ObjectId(id)) } });
    next();
  } catch (error) {
    console.error(error);
    next(error);
  }
})

const Filiere = mongoose.model("Filiere", filiereSchema, "filieres", { strict: false });

module.exports = Filiere;
