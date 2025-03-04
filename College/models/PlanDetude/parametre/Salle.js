const mongoose = require("mongoose");
const { v4: uuidv4 } = require("uuid");

const salleSchema = new mongoose.Schema({
    name: { type: String, required: true },
    code: { type: String, unique: true, default: uuidv4 },
    capacity: { type: Number },
    typeSalle: { type: mongoose.Types.ObjectId, ref: "TypeSalleCollege" },
    bloc: { type: mongoose.Types.ObjectId, ref: "BlocCollege" },
    scholarityConfigId: {
        type: mongoose.Types.ObjectId,
        ref: "ScholarityConfig",
    },
});
salleSchema.pre(
    "deleteOne",
    { document: true, query: false },
    async function (next) {
        await mongoose
            .model("TypeSalleCollege")
            .updateOne({ _id: this.typeSalle }, { $pull: { salles: this._id } });
        await mongoose
            .model("BlocCollege")
            .updateOne({ _id: this.bloc }, { $pull: { salles: this._id } });

        next();
    }
);
const Salle = mongoose.model("SalleCollege", salleSchema, "salleColleges", {
    strict: false,
});
module.exports = Salle;
