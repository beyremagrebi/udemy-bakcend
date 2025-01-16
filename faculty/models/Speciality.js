const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');
const { UniversityScholarityConfig } = require('../../global/models/ScholarityConfig');



const specialitySchema = new mongoose.Schema({
  name: { type: String, required: true, maxlength: 50 },
  code: { type: String, unique: true, default: uuidv4 },
  scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
  //sous-periode
  sousPeriodes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'SousPeriode' }],
  parcours: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Parcours' }], 
  // parcours: { type: mongoose.Schema.Types.ObjectId, ref: 'Parcours' }, 
  departement: { type: mongoose.Schema.Types.ObjectId, ref: 'DepartementFaculty' },

});

specialitySchema.pre("deleteOne",{document:true,query:false},async function(next) {
  await mongoose.model("SousPeriode").updateMany({ _id: { $in: this.sousPeriodes } }, { $pull: { specialities: this._id } });
  await mongoose.model("Parcours").deleteMany({ _id: { $in: this.parcours } });
  next();
})

specialitySchema.pre("deleteMany", { document: false, query: true }, async function (next) {
  try {
    const sousPeriodeModel = mongoose.model("SousPeriode");
    const specialities = await this.model.find(this.getQuery());
    const sousPeriodesIds = specialities.reduce((ids, speciality) => {
      return ids.concat(speciality.sousPeriodes.map(id => id));
    }, []);
    const configIds = specialities.reduce((ids, speciality) => {
      return ids.concat(speciality.scholarityConfigId);
    }, []);
    await UniversityScholarityConfig.updateMany({ _id: { $in: configIds } }, { $pull: { specialities: { $in: specialities.map(speciality => speciality._id) } } });
    await sousPeriodeModel.updateMany({ _id: { $in: sousPeriodesIds } }, { $pull: { specialities: { $in: specialities.map(speciality => speciality._id) } } });
    next();
  } catch (error) {
    console.log(error);
    next(error);
  }
});

const Speciality = mongoose.model("specialityFaculty", specialitySchema);

module.exports = Speciality;
