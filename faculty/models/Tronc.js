const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');
const { UniversityScholarityConfig } = require('../../global/models/ScholarityConfig');



const troncSchema = new mongoose.Schema({
  name: { type: String, required: true, maxlength: 50 },
  code: { type: String, unique: true, default: uuidv4 },
  scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
  //sous-periode
  sousPeriodes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'SousPeriode' }],
  //parcours
  parcours: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Parcours' }],
  departement: { type: mongoose.Schema.Types.ObjectId, ref: 'DepartementFaculty' },

});

troncSchema.pre("deleteOne",{document:true,query:false},async function(next) {
  await mongoose.model("SousPeriode").updateMany({ _id: { $in: this.sousPeriodes } }, { $pull: { troncs: this._id } });
  await mongoose.model("Parcours").deleteMany({ _id: { $in: this.parcours } });
  next();
})

troncSchema.pre("deleteMany", { document: false, query: true }, async function (next) {
  try {
    const sousPeriodeModel = mongoose.model("SousPeriode");
    const troncs = await this.model.find(this.getQuery());
    const sousPeriodesIds = troncs.reduce((ids, tronc) => {
      return ids.concat(tronc.sousPeriodes.map(id => id));
    }, []);
    const configIds = troncs.reduce((ids, tronc) => {
      return ids.concat(tronc.scholarityConfigId);
    }, []);
    await UniversityScholarityConfig.updateMany({ _id: { $in: configIds } }, { $pull: { troncs: { $in: troncs.map(tronc => tronc._id) } } });
    await sousPeriodeModel.updateMany({ _id: { $in: sousPeriodesIds } }, { $pull: { troncs: { $in: troncs.map(tronc => tronc._id) } } });
    next();
  } catch (error) {
    console.log(error);
    next(error);
  }
});

const Tronc = mongoose.model("troncFaculty", troncSchema);

module.exports = Tronc;
