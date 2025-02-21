const mongoose = require("mongoose")
const Schema = mongoose.Schema

const pointageSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    arrivalTime: {
      type: String,
    },
    compteurEnSecondes: {
       type: String,
    },
    pauseTime: [
      {
        _id: false,
        pauseStartTime: { type: String },
        pauseEndTime: { type: String },
        pauseDuration: { type: String },
      },
    ],
    endTime: {
      type: String,
    },
    listTimeSansPause: [
      {
        _id: false,
        startTime: { type: String },
        endTime: { type: String },
        duration: { type: String },
      },
    ],
    totalTime: {
      type: String,
    },
       
     validation: {
      type: String,
      enum: ["Valide", "Non valide", ""],
      default: "",
    }, 
    ScholarityConfigId : {type: Schema.Types.ObjectId, ref:"ScholarityConfig"},
    
  },
  { timestamps: true, collection: "PointageLycee" }
)

const Pointage = mongoose.model(
  "PointageLycee",
  pointageSchema,
  "PointageLycee"
)
module.exports = Pointage
