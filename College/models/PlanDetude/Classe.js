const mongoose = require("mongoose");

const classeSchema = new mongoose.Schema({
    name: { type: String, required: true },
    parcour: { type: mongoose.Types.ObjectId, ref: "Parcours" },
    abilityMaximum: { type: Number },
    periode: { type: mongoose.Types.ObjectId, ref: "PeriodFaculty" },
    students: [{ type: mongoose.Types.ObjectId, ref: "User" }],
    scholarityConfigId: {

        type: mongoose.Types.ObjectId,
        ref: "ScholarityConfig",
    },
    sousPeriodes: [
        {
            _id: false,
            sousPeriodeId: { type: mongoose.Types.ObjectId, ref: "SousPeriode" },
            teachings: [{ type: mongoose.Types.ObjectId, ref: "Teaching" }],
        }
    ],

    instructors: [{ type: mongoose.Types.ObjectId, ref: "User" }],
    groupNumber: { type: Number },
    avaibility: [{ type: mongoose.Types.ObjectId, ref: "SessionFaculty" }],

    Time: {
        type: String,
        enum: ["Jour", "Soir"], default: "Jour", required: true
    },

});

const Classe = mongoose.model(
    "ClasseCollege",
    classeSchema,
    "classeColleges",
    { strict: false }
);
module.exports = Classe;
