const mongoose = require("mongoose");

const departementSchema = new mongoose.Schema({
  name: { type: String, required: true, maxlength: 50 },
  code: { type: String, unique: true },
  domaine: { type: mongoose.Types.ObjectId, ref: "Domaine" },
  facility: { type: mongoose.Types.ObjectId, ref: "Facility" },
  specialities: [{ type: mongoose.Types.ObjectId, ref: "speciality" }],
});

departementSchema.pre("deleteOne", { document: true, query: false }, async function (next) {
  try {
    await mongoose.model("speciality").deleteMany({ _id: { $in: this.specialities } });
    next();
  } catch (error) {
    console.error(error);
    next(error);
  }
});

departementSchema.pre("deleteMany", { document: false, query: true }, async function (next) {
  try {
    const specialityModel = mongoose.model("speciality");

    // Access documents being queried using 'find'
    const departements = await this.model.find(this.getQuery());

    // Extract specialityIds from all departements
    const specialityIds = departements.reduce((ids, departement) => {
      return ids.concat(departement.specialities.map(id => id));
    }, []);

    // Delete associated speciality documents
    await specialityModel.deleteMany({ _id: { $in: specialityIds.map(id => new mongoose.Types.ObjectId(id)) } });

    next();
  } catch (error) {
    console.error(error);
    next(error);
  }
});


const departementModel = mongoose.model("departement",
  departementSchema,
  "departements",
  { strict: false }
);
module.exports = departementModel;
