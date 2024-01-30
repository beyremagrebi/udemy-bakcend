const mongoose = require("mongoose");
const { v4: uuidv4 } = require('uuid');
const { UniversityScholarityConfig } = require("../ScholarityConfig");


const parcoursSchema = new mongoose.Schema({
    name: { type: String },
    code: { type: String, unique: true, default: uuidv4 },
    speciality: { type: mongoose.Types.ObjectId, ref: "specialityFaculty" },
    niveau: { type: mongoose.Types.ObjectId, ref: "LevelAndFiliere" },
    scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },

},
    { timestamps: true }
);

parcoursSchema.pre("deleteMany",{document:false,query:true}, async function (next) {
  try {
    const parcours = await this.model.find(this.getQuery());
    const configIds = parcours.reduce((ids, parcours) => {
      return ids.concat(parcours.scholarityConfigId);
    },[]);
    await UniversityScholarityConfig.updateMany({ _id: { $in: configIds } }, { $pull: { parcours: { $in: parcours.map(parcours => parcours._id) } } });
    next();
  } catch (error) {
    console.log(error);
    next(error);
  }
});


const Parcours = mongoose.model("Parcours", parcoursSchema, "parcours", { strict: false });

module.exports = Parcours;
