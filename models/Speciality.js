const mongoose = require('mongoose');



const specialitySchema  = new mongoose.Schema({
    name: { type: String,required:true, maxlength:50 },
    code:{type:String,unique:true},
    facilityId:{type:mongoose.Types.ObjectId,ref:"Facility"},
    departement: { type: mongoose.Types.ObjectId, ref: "departement"},
    levels:[{type: mongoose.Types.ObjectId, ref: "Level"}],
});

specialitySchema.pre("deleteOne", { document: true, query: false }, async function (next) {
  try {
    await mongoose.model("Level").deleteMany({ _id: { $in: this.levels } });
    next();
  } catch (error) {
    console.error(error);
    next(error);
  }
});
specialitySchema.pre("deleteMany", { document: false, query: true }, async function (next) {
  try {
    const levelModel = mongoose.model("Level");

    const specialities = await this.model.find(this.getQuery());

    const levelsIds = specialities.reduce((ids, speciality) => {
      return ids.concat(speciality.levels.map(id => id));
    }, []);

    await levelModel.deleteMany({ _id: { $in: levelsIds.map(id => new mongoose.Types.ObjectId(id)) } });

    next();
  } catch (error) {
    console.error(error);
    next(error);
  }
});

module.exports = mongoose.model("speciality", specialitySchema, "specialities", { strict: false });
