const mongoose = require("mongoose");
const { v4: uuidv4 } = require("uuid");

const salleSchema = new mongoose.Schema({
    name: { type: String, required: true },
    code: { type: String, unique: true, default: uuidv4 },
    capacity: { type: Number },
    typeSalle: { type: mongoose.Types.ObjectId, ref: "TypeSalleLycee" },
    bloc: { type: mongoose.Types.ObjectId, ref: "BlocLycee" },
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
            .model("TypeSalleLycee")
            .updateOne({ _id: this.typeSalle }, { $pull: { salles: this._id } });
        await mongoose
            .model("BlocLycee")
            .updateOne({ _id: this.bloc }, { $pull: { salles: this._id } });

        next();
    }
);
const Salle = mongoose.model("SalleLycee", salleSchema, "salleLycees", {
    strict: false,
});
module.exports = Salle;
