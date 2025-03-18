const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const pointageConfigSchema = new Schema(
  {
    maxPauseDuration: { 
      type: String,
      required: true,
    },
    maxTotalPauseTime: { 
      type: String,
      required: true,
    },
    maxWorkHours: { 
      type: String,
      required: true,
    }, 
    validate :  {
      type: String,
      enum: ['Valide', 'Non valide'], 
      default: 'Non valide' 
    },
    ScholarityConfigId : {type: Schema.Types.ObjectId, ref:"ScholarityConfig"},
    PointageID : [{type:Schema.Types.ObjectId , ref : "PointageLycee"}],
  },
  { timestamps: true, collection: "PointageConfigLycee" }
);

const PointageConfig = mongoose.model("PointageConfigLycee", pointageConfigSchema);
module.exports = PointageConfig;
