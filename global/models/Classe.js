const mongoose = require("mongoose");

const classeSchema = new mongoose.Schema({
  name: { type: String, required:true, maxlength:50 },
  code:{type:String,unique:true},
  type: { type: String }, // onsite or online
  students: [{ type: mongoose.Types.ObjectId, ref: "User" }],
  instructors: [{ type: mongoose.Types.ObjectId, ref: "User" }],
  classrooms: [{type: mongoose.Types.ObjectId, ref: "Salle" }],
  level:{type: mongoose.Types.ObjectId, ref: "Level"},
  facilityId:{type: mongoose.Types.ObjectId, ref: "Facility"},
  semester:{type:mongoose.Types.ObjectId,ref:"Semester"},
  abilityMaximum:{type:Number},
  year:{type:String},
  startDate:{type:Date},
  endDate:{type:Date},
  planings:[{type:mongoose.Types.ObjectId,ref:"Classe"}]
});

classeSchema.pre("deleteOne", { document: true, query: false }, async function (next) {
  try {
    await mongoose.model("Planing").deleteMany({ _id: { $in: this.planings } });
    next();
  } catch (error) {
    console.error(error);
    next(error);
  }
});

classeSchema.pre("deleteMany", { document: false, query: true }, async function (next) {
  try {
    const planingModel = mongoose.model("Planing");
    const classes = await this.model.find(this.getQuery());
    const planingsIds = classes.reduce((ids, classe) => {
      return ids.concat(classe.planings.map(id => id));
    }, []);
    await planingModel.deleteMany({ _id: { $in: planingsIds.map(id => new mongoose.Types.ObjectId(id)) } });
    next();
  } catch (error) {
    console.error(error);
    next(error);
  }
})
module.exports = mongoose.model("Classe", classeSchema, "classes", { strict: false });
