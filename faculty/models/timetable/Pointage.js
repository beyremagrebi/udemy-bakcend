const mongoose = require("mongoose")
const Schema = mongoose.Schema

const pointageSchema = new Schema(
  {
      //Verif UserID ROLE If its Permanent and Role Collaborateurs on va get Le suivi Pontage. 
      //IF UserID = Instructor Vacataire On va garder le méme méthode .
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
       
    //  JourPresence : {type:String , enum : ["Present", "Absent"] , default : "",},
     validation: {
      type: String,
      enum: ["Valide", "Non valide", ""],
      default: "",
    }, 
    ScholarityConfigId : {type: Schema.Types.ObjectId, ref:"ScholarityConfig"},


  },
  { timestamps: true, collection: "PointageFaculty" }
)

const Pointage = mongoose.model(
  "PointageFaculty",
  pointageSchema,
  "PointageFaculty"
)
module.exports = Pointage
