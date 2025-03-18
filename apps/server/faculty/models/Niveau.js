const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');
const { UniversityScholarityConfig } = require('../../global/models/ScholarityConfig');

// todo get all populate  departement and domaines
const levelAndFiliereSchema  = new mongoose.Schema({
    name: { type: String, required:true, maxlength:100 },
    code: { type: String, unique: true, default: uuidv4},
    filiere : { type: mongoose.Schema.Types.ObjectId, ref: 'Filiere' },
    level : { type: Number },
    sousPeriodes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'SousPeriode' }],
    scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
    parcours :[ { type: mongoose.Schema.Types.ObjectId, ref: 'Parcours' }], // get parcour by level
    //module
});

levelAndFiliereSchema.pre("deleteOne",{ document: true, query: false }, async function (next) {
  await mongoose.model("Filiere").updateMany({ _id: { $in: this.filiere } }, { $pull: { niveaux: this._id } });
  await mongoose.model("Parcours").deleteMany({ _id: { $in: this.parcours } });
  await mongoose.model("SousPeriode").updateMany({ _id: { $in: this.sousPeriodes } }, { $pull: { niveaux: this._id } });
  next();
});
levelAndFiliereSchema.pre("deleteMany",{ document: false, query: true }, async function (next) {
  try {
    const parcoursModel = mongoose.model("Parcours");
    const levelAndFiliere = await this.model.find(this.getQuery());
    const configIds = levelAndFiliere.reduce((ids, levelAndFiliere) => {
      return ids.concat(levelAndFiliere.scholarityConfigId);
    },[]);
    await UniversityScholarityConfig.updateMany({ _id: { $in: configIds } }, { $pull: { niveaux: { $in: levelAndFiliere.map(levelAndFiliere => levelAndFiliere._id) } } });
    const levelAndFiliereIds = levelAndFiliere.reduce((ids, levelAndFiliere) => {
      return ids.concat(levelAndFiliere.parcours.map(id => id));
    }, []);
    await parcoursModel.deleteMany({ _id: { $in: levelAndFiliereIds.map(id => new mongoose.Types.ObjectId(id)) } });
    next();
  } catch (error) {
    console.error(error);
    next(error);
  } 
})

const LevelAndFiliere = mongoose.model("LevelAndFiliere", levelAndFiliereSchema, "levelsAndFilieres", { strict: false });

module.exports = LevelAndFiliere;

