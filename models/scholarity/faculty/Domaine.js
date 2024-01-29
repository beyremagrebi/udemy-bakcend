const mongoose = require("mongoose");
const { v4: uuidv4 } = require('uuid');



const domaineSchema = new mongoose.Schema({
  name: { type: String },
  code: { type: String, unique: true, default: uuidv4 },
  departements: [{ type: mongoose.Types.ObjectId, ref: "DepartementFaculty" }],
  scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },
},
  { timestamps: true }
);

domaineSchema.pre("deleteOne", { document: false, query: true }, async function (next) {
  await mongoose.model("DepartementFaculty").deleteMany({ _id: { $in: this.departements } });
  next();
});
domaineSchema.pre("deleteMany", { document: false, query: true }, async function (next) {
  console.log("hello world");
  try {
    const departementModel = mongoose.model("DepartementFaculty");
    const domaines = await this.model.find(this.getQuery());
    const departementsIds = domaines.reduce((ids, domaine) => {
      return ids.concat(domaine.departements.map(id => id));
    }, []);
    console.log("departement ids", departementsIds);
    await departementModel.deleteMany({ _id: { $in: departementsIds.map(id => new mongoose.Types.ObjectId(id)) } });
    next();
  } catch (error) {
    console.error(error);
    next(error);
  }
});

const Domaine = mongoose.model("DomaineFaculty", domaineSchema, "domainesFaculties", { strict: false });

module.exports = Domaine;
