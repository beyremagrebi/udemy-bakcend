const mongoose = require("mongoose");
const { v4: uuidv4 } = require("uuid");

const salleSchema = new mongoose.Schema({
  name: { type: String, required: true },
  code: { type: String, unique: true, default: uuidv4 },
  capacity: { type: Number },
  typeSalle: { type: mongoose.Types.ObjectId, ref: "TypeSalleFaculty" },
  bloc: { type: mongoose.Types.ObjectId, ref: "BlocFaculty" },
  scholarityConfigId: {
    type: mongoose.Types.ObjectId,
    ref: "ScholarityConfig",
  },
  avaibility: [{ type: mongoose.Types.ObjectId, ref: "SessionFaculty" }],
});
salleSchema.pre(
  "deleteOne",
  { document: true, query: false },
  async function (next) {
    await mongoose
      .model("TypeSalleFaculty")
      .updateOne({ _id: this.typeSalle }, { $pull: { salles: this._id } });
    await mongoose
      .model("BlocFaculty")
      .updateOne({ _id: this.bloc }, { $pull: { salles: this._id } });

    next();
  }
);
const Salle = mongoose.model("SalleFaculty", salleSchema, "salleFaculties", {
  strict: false,
});
module.exports = Salle;
