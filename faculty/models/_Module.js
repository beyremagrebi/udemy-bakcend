/**
 * whay the string name _Module (module with _ as a prefix ) ?
 * because the name Module causes some errors ( i guess it's a taken word for the express framwork )
 */

const mongoose = require('mongoose');
const { UniversityScholarityConfig } = require('../../global/models/ScholarityConfig');

const moduleSchema = new mongoose.Schema({
  name: { type: String, required: true, maxlength: 50 },
  type: {
    type: String,
    enum: ['tronc-commun', 'specialite'], 
    require:true         
  },
  code: { type: String, required: true },
  coefficient: { type: Number, default: 0 },
  credit: { type: Number, default: 0 },
  scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
  sousPeriode: { type: mongoose.Types.ObjectId, ref: "SousPeriode" },
  parcour: { type: mongoose.Types.ObjectId, ref: "Parcours" },
  subjects: [{ type: mongoose.Types.ObjectId, ref: "SubjectFaculty" }],
  speciality : {type: mongoose.Types.ObjectId, ref: "specialityFaculty" ,required : false },

});

moduleSchema.pre("deleteOne", { document: true, query: false }, async function (next) {
  try {
    await mongoose.model("SubjectFaculty").deleteMany({ _id: { $in: this.subjects } });
    next();
  } catch (error) {
    console.error(error);
    next(error);
  }
});

moduleSchema.pre("deleteMany", { document: false, query: true }, async function (next) {
  try {
    const subjectModel = mongoose.model("SubjectFaculty");

    const modules = await this.model.find(this.getQuery());

    const subjectsIds = modules.reduce((ids, _module) => {
      return ids.concat(_module.subjects.map(id => id));
    }, []);

    await subjectModel.deleteMany({ _id: { $in: subjectsIds.map(id => new mongoose.Types.ObjectId(id)) } });

    const configIds = modules.reduce((ids, module) => {
      return ids.concat(module.scholarityConfigId);
    }, []);
    await UniversityScholarityConfig.updateMany({ _id: { $in: configIds.map(id => new mongoose.Types.ObjectId(id)) } }, { $pull: { modules: modules.map(m => new mongoose.Types.ObjectId(m)) } })

    next();
  } catch (error) {
    console.error(error);
    next(error);
  }
});

module.exports = mongoose.model("Module", moduleSchema, "modules", { strict: false });
