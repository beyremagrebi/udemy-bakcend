const { Schema, model, Types } = require("mongoose")

const schema = new Schema({

  
    config: { type: Types.ObjectId, ref: "TimetableConfigFaculty" },
    class: { type: Types.ObjectId, ref: "ClasseFaculty" },
    sessions: [{ type: Types.ObjectId, ref: "SessionFaculty" }],
    ScholarityConfigId : {type: Types.ObjectId, ref:"ScholarityConfig"},
    DateDebut : { type: Date, required: true },
    DateFin : { type: Date, required: true },
    mainPlaning: { type: Types.ObjectId, ref: "MainPlannig" },
    sousPeriodeId: { type: Types.ObjectId, ref: "SousPeriode" },
    
  },
  { timestamps: true },
)


const Timetable = model("TimetableFaculty", schema, "f-timetables")

module.exports = Timetable
