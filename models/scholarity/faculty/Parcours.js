const mongoose = require("mongoose");
const { v4: uuidv4 } = require('uuid');
const { UniversityScholarityConfig } = require("../ScholarityConfig");


const parcoursSchema = new mongoose.Schema({
  name: { type: String },
  parcourName: { type: String },
  code: { type: String, unique: true, default: uuidv4 },
  speciality: { type: mongoose.Types.ObjectId, ref: "specialityFaculty" },
  niveau: { type: mongoose.Types.ObjectId, ref: "LevelAndFiliere" },
  scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
  modules: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Module' }],
  classes: [{ type: mongoose.Types.ObjectId, ref: "ClasseFaculty" }]
},
  { timestamps: true }
);

parcoursSchema.pre("deleteOne", { document: true, query: false }, async function (next) {
  await mongoose.model("specialityFaculty").updateOne({ _id: this.speciality }, { $pull: { parcours: this._id } });
  await mongoose.model("LevelAndFiliere").updateOne({ _id: this.niveau }, { $pull: { parcours: this._id } });
  next();
});
parcoursSchema.pre("deleteMany", { document: false, query: true }, async function (next) {
  try {
    const parcours = await this.model.find(this.getQuery());
    const configIds = parcours.reduce((ids, parcours) => {
      return ids.concat(parcours.scholarityConfigId);
    }, []);
    const specialityIds = parcours.reduce((ids, parcours) => {
      return ids.concat(parcours.speciality);
    }, []);
    const levelIds = parcours.reduce((ids, parcours) => {
      return ids.concat(parcours.niveau);
    }, []);
    await mongoose.model("specialityFaculty").updateMany({ _id: { $in: specialityIds } }, { $pull: { parcours: { $in: parcours.map(parcours => parcours._id) } } });
    await mongoose.model("LevelAndFiliere").updateMany({ _id: { $in: levelIds } }, { $pull: { parcours: { $in: parcours.map(parcours => parcours._id) } } });
    await UniversityScholarityConfig.updateMany({ _id: { $in: configIds } }, { $pull: { parcours: { $in: parcours.map(parcours => parcours._id) } } });
    next();
  } catch (error) {
    console.log(error);
    next(error);
  }
});


const Parcours = mongoose.model("Parcours", parcoursSchema, "parcours", { strict: false });

module.exports = Parcours;
