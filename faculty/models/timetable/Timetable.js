const { Schema, model, Types } = require("mongoose")

const schema = new Schema({
    // Add an attribute to say if timetable is active or not (date)
    validUntil: { type: String, required: true },

    // References
    config: { type: Types.ObjectId, ref: "TimetableConfigFaculty" },
    class: { type: Types.ObjectId, ref: "ClasseFaculty" },
    sessions: [{ type: Types.ObjectId, ref: "SessionFaculty" }],
  },
  { timestamps: true },
)


const Timetable = model("TimetableFaculty", schema, "f-timetables")

module.exports = Timetable
