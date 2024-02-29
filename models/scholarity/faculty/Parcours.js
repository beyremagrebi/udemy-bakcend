const mongoose = require("mongoose");
const { v4: uuidv4 } = require('uuid');
const { UniversityScholarityConfig } = require("../ScholarityConfig");


const parcoursSchema = new mongoose.Schema({
  name: { type: String },
  parcourName: { type: String },
  code: { type: String, unique: true, default: uuidv4 },
  speciality: { type: mongoose.Types.ObjectId, ref: "specialityFaculty" },
  tronc: { type: mongoose.Types.ObjectId, ref: "troncFaculty" },
  niveau: { type: mongoose.Types.ObjectId, ref: "LevelAndFiliere" },
  scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
  modules: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Module' }],
  classes: [{ type: mongoose.Types.ObjectId, ref: "ClasseFaculty" }],
  users: [{ type: mongoose.Types.ObjectId, ref: "User" }]

},
  { timestamps: true }
);

parcoursSchema.pre("deleteOne", { document: true, query: false }, async function (next) {
  await mongoose.model("specialityFaculty").updateOne({ _id: this.speciality }, { $pull: { parcours: this._id } });
  await mongoose.model("troncFaculty").updateOne({ _id: this.tronc }, { $pull: { parcours: this._id } });
  await mongoose.model("LevelAndFiliere").updateOne({ _id: this.niveau }, { $pull: { parcours: this._id } });
  /**
   * Delete-Cascade Modules and Classes
  */
  await mongoose.model("Module").deleteMany({_id: { $in: this.modules} });
  await mongoose.model("ClasseFaculty").deleteMany({_id: { $in: this.classes}});
  next();
});


parcoursSchema.pre("deleteOne", { document: true, query: false }, async function (next) {
  try {
    const User = mongoose.model("User");
    // Find all users that reference this parcours in their 'parcour' field
    const users = await User.find({ parcour: this._id });

    // Remove the reference to the parcours from the 'parcour' field in each user document
    await Promise.all(
      users.map(async (user) => {
        user.parcour = undefined;
        await user.save();
      })
    );

    next();
  } catch (error) {
    next(error);
  }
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
    const troncIds = parcours.reduce((ids, parcours) => {
      return ids.concat(parcours.tronc);
    }, []);
    const levelIds = parcours.reduce((ids, parcours) => {
      return ids.concat(parcours.niveau);
    }, []);
    await mongoose.model("specialityFaculty").updateMany({ _id: { $in: specialityIds } }, { $pull: { parcours: { $in: parcours.map(parcours => parcours._id) } } });
    await mongoose.model("troncFaculty").updateMany({ _id: { $in: troncIds } }, { $pull: { parcours: { $in: parcours.map(parcours => parcours._id) } } });
    await mongoose.model("LevelAndFiliere").updateMany({ _id: { $in: levelIds } }, { $pull: { parcours: { $in: parcours.map(parcours => parcours._id) } } });
    await UniversityScholarityConfig.updateMany({ _id: { $in: configIds } }, { $pull: { parcours: { $in: parcours.map(parcours => parcours._id) } } });
    /**
     * Delete-Cascade Modules and Classes 
    */
    const moduleIds = parcours.reduce((ids, parcours) => {
      return ids.concat(parcours.modules.map(id => id));
    }, []);
    
    const classeIds = parcours.reduce((ids, parcours) => {
      return ids.concat(parcours.classes.map(id => id));
    }, []);
    await mongoose.model("Module").deleteMany({ _id : { $in : moduleIds.map(id => new mongoose.Types.ObjectId(id) )}});
    await mongoose.model("ClasseFaculty").deleteMany({ _id : { $in : classeIds.map(id => new mongoose.Types.ObjectId(id) )}});
    
    next();
  } catch (error) {
    console.log(error);
    next(error);
  }
});


const Parcours = mongoose.model("Parcours", parcoursSchema, "parcours", { strict: false });

module.exports = Parcours;
