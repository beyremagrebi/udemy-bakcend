const mongoose = require('mongoose');



const levelSchema  = new mongoose.Schema({
    name: { type: String, required:true, maxlength:50 },
    code:{type:String,unique:true},
    facilityId:{type:mongoose.Types.ObjectId,ref:"Facility"},
    modules:[{type:mongoose.Types.ObjectId,ref:"module"}],
    semestres:[{type:mongoose.Types.ObjectId,ref:"Semester"}],
    classes:[{type:mongoose.Types.ObjectId, ref: "Classe"}],
    speciality: { type: mongoose.Types.ObjectId, ref: "speciality" },
    subjects:[{type:mongoose.Types.ObjectId,ref:"Subject"}], // TODO : will be added to the documentation
    periods:[{type:mongoose.Types.ObjectId,ref:"Period"}]
});

levelSchema.pre("deleteOne", { document: true, query: false }, async function (next) {
  try {
    await mongoose.model("module").deleteMany({ _id: { $in: this.modules } });
    await mongoose.model("Semester").deleteMany({ _id: { $in: this.semestres } });
    await mongoose.model("Classe").deleteMany({ _id: { $in: this.classes } });
    await mongoose.model("Subject").deleteMany({ _id: { $in: this.subjects } });
    await mongoose.model("Period").deleteMany({ _id: { $in: this.periods } });
    next();
  } catch (error) {
    console.error(error);
    next(error);
  }
});

levelSchema.pre("deleteMany", { document: false, query: true }, async function (next) {
  try {
    const modelsToDelete = [
      mongoose.model("module"),
      mongoose.model("Semester"),
      mongoose.model("Classe"),
      mongoose.model("Subject"),
      mongoose.model("Period"),
    ];

    const levels = await this.model.find(this.getQuery());

    for (const model of modelsToDelete) {
      const modelField = model.modelName.toLowerCase() + "s";

      const modelIds = levels.reduce((ids, level) => {
        const modelFieldArray = level[modelField];
        if (modelFieldArray && Array.isArray(modelFieldArray)) {
          return ids.concat(modelFieldArray.map(id => id));
        }
        return ids;
      }, []);

      await model.deleteMany({ _id: { $in: modelIds.map(id => new mongoose.Types.ObjectId(id)) } });
    }

    next();
  } catch (error) {
    console.error(error);
    next(error);
  }
});




module.exports = mongoose.model("Level", levelSchema, "levels", { strict: false });
