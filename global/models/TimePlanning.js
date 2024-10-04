const { Schema, model } = require("mongoose")

const Facility = require("./Facility")

const schema = new Schema({
  morning: {
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
  },
  afternoon: {
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
  },

  // References
  facility: { type: Schema.Types.ObjectId, ref: "Facility", required: true },
})

schema.post("save", async (doc) => {
  await Facility.findByIdAndUpdate(doc.facility, {
    $set: { planning: doc._id },
  })
})

const TimePlanning = model("TimePlanning", schema, "time-plannings")

module.exports = TimePlanning