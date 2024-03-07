const mongoose = require("mongoose");
const { v4: uuidv4 } = require('uuid');
const Salle = require('../../../models/scholarity/faculty/Salle.js');
const Bloc = require("../../../models/scholarity/faculty/Bloc.js");


const typeSalleSchema = new mongoose.Schema({
  name: { type: String, required: true },
  code: { type: String, unique: true, default: uuidv4 },
  salles : [{ type: mongoose.Schema.Types.ObjectId, ref: 'SalleFaculty' }],
  scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },

});
typeSalleSchema.pre("deleteOne", { document: true, query: false }, async function (next) {
  try {
    const typeSalle = this;

    // Find all salles associated with this typeSalle
    const salles = await Salle.find({ typeSalle: typeSalle._id });

    // Delete each salle associated with this typeSalle
    for (const salle of salles) {
      await salle.deleteOne();
    }

    // Remove references to these salles from associated blocs
    await Bloc.updateMany({ salles: { $in: salles.map(salle => salle._id) } }, { $pull: { salles: { $in: salles.map(salle => salle._id) } } });

    next();
  } catch (error) {
    next(error);
  }
});

const TypeSalle = mongoose.model("TypeSalleFaculty", typeSalleSchema, "typeSalleFaculties", { strict: false });
module.exports = TypeSalle;
