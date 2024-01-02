/**
 * whay the string name _Module (module with _ as a prefix ) ?
 * because the name Module causes some errors ( i guess it's a taken word for the express framwork )
 */

const mongoose = require('mongoose');



const moduleSchema  = new mongoose.Schema({
    name: { type: String, required:true, maxlength:50 },
    code:{type:String,unique:true},
    coefficient:{type:Number},
    credit:{type:Number},
    type:{type:String,enum:["TD","Cour","TP"]},
    semester:{type:mongoose.Types.ObjectId,ref:"Semester"},
    facilityId:{type:mongoose.Types.ObjectId,ref:"Facility"},
    subjects:[{type:mongoose.Types.ObjectId,ref:"Subject"}],
    level:{type:mongoose.Types.ObjectId,ref:"Level"},
});

moduleSchema.pre("deleteOne", { document: true, query: false }, async function (next) {
  try {
    await mongoose.model("Subject").deleteMany({ _id: { $in: this.subjects } });
    next();
  } catch (error) {
    console.error(error);
    next(error);
  }
});

moduleSchema.pre("deleteMany", { document: false, query: true }, async function (next) {
  try {
    const subjectModel = mongoose.model("Subject");

    const modules = await this.model.find(this.getQuery());

    const subjectsIds = modules.reduce((ids, _module) => {
      return ids.concat(_module.subjects.map(id => id));
    }, []);

    await subjectModel.deleteMany({ _id: { $in: subjectsIds.map(id => new mongoose.Types.ObjectId(id)) } });

    next();
  } catch (error) {
    console.error(error);
    next(error);
  }
});

module.exports = mongoose.model("module", moduleSchema, "modules", { strict: false });
