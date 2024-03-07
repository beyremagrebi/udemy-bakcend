const mongoose = require("mongoose");
const { v4: uuidv4 } = require('uuid');
const Salle = require('../../../models/scholarity/faculty/Salle.js');
const TypeSalle = require('../../../models/scholarity/faculty/TypeSalle.js');


const blocSchema = new mongoose.Schema({
    name: { type: String, required: true },
    code: { type: String, unique: true, default: uuidv4 },
    salles : [{ type: mongoose.Schema.Types.ObjectId, ref: 'SalleFaculty' }],
    scholarityConfigId: { type: mongoose.Types.ObjectId, ref: "ScholarityConfig" },

});
blocSchema.pre("deleteOne", { document: true, query: false }, async function (next) {
    try {
        const bloc = this;

        // Find all salles associated with this bloc
        const salles = await Salle.find({ bloc: bloc._id });

        // Delete each salle associated with this bloc
        for (const salle of salles) {
            await salle.deleteOne();
        }

    // Remove references to these salles from associated TypeSalle
    await TypeSalle.updateMany({ salles: { $in: salles.map(salle => salle._id) } }, { $pull: { salles: { $in: salles.map(salle => salle._id) } } });

        next();
    } catch (error) {
        next(error);
    }
});
const Bloc = mongoose.model("BlocFaculty", blocSchema, "blocFaculties", { strict: false });
module.exports = Bloc;
