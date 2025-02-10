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
      enum: ["Jour", "Soir"],  default: "Jour" , required: true},

  });

  // Delete the related timetables
  classeSchema.pre("deleteOne", { document: true, query: false }, async function (
    next
  ) {
    try {
      const timetableModel = mongoose.model("TimetableFaculty");
      await timetableModel.deleteMany({ class: this._id });

      next();
    } catch (error) {
      console.error(error);
      next(error);
    }
  });

  const Classe = mongoose.model(
    "ClasseFaculty",
    classeSchema,
    "classeFaculties",
    { strict: false }
  );
  module.exports = Classe;
